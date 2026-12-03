import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { initializePaystackTransaction } from "@/lib/paystack";

type CheckoutLine = { productId: string; variantId: string | null; quantity: number };

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer, address, lines, shippingFee } = body as {
      customer: { fullName: string; email: string; phone: string };
      address: {
        line1: string;
        line2?: string;
        suburb: string;
        city: string;
        province: string;
        postalCode?: string;
      };
      lines: CheckoutLine[];
      shippingFee: number;
    };

    if (!customer?.email || !lines?.length) {
      return NextResponse.json({ error: "Missing customer details or empty cart." }, { status: 400 });
    }

    const supabase = createServiceClient();

    // 1. Re-fetch real prices & stock from the DB — never trust client-sent prices.
    const productIds = [...new Set(lines.map((l) => l.productId))];
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("*, product_variants(*)")
      .in("id", productIds)
      .eq("is_active", true);

    if (productsError || !products) {
      return NextResponse.json({ error: "Could not verify products." }, { status: 500 });
    }

    const orderItems: {
      product_id: string;
      variant_id: string | null;
      product_name: string;
      variant_label: string | null;
      unit_price: number;
      quantity: number;
      line_total: number;
    }[] = [];

    let subtotal = 0;

    for (const line of lines) {
      const product = products.find((p) => p.id === line.productId);
      if (!product) {
        return NextResponse.json({ error: `Product no longer available.` }, { status: 400 });
      }

      let unitPrice = product.price;
      let variantLabel: string | null = null;

      if (line.variantId) {
        const variant = (product.product_variants ?? []).find((v: any) => v.id === line.variantId);
        if (!variant) {
          return NextResponse.json({ error: `Selected option no longer available.` }, { status: 400 });
        }
        if (variant.stock_qty < line.quantity) {
          return NextResponse.json(
            { error: `${product.name} is out of stock in that option.` },
            { status: 409 }
          );
        }
        unitPrice = variant.price_override ?? product.price;
        variantLabel = [variant.size, variant.color].filter(Boolean).join(" / ") || null;
      }

      const lineTotal = unitPrice * line.quantity;
      subtotal += lineTotal;

      orderItems.push({
        product_id: product.id,
        variant_id: line.variantId,
        product_name: product.name,
        variant_label: variantLabel,
        unit_price: unitPrice,
        quantity: line.quantity,
        line_total: lineTotal,
      });
    }

    const safeShippingFee = typeof shippingFee === "number" ? shippingFee : 80;
    const total = subtotal + safeShippingFee;

    // 2. Upsert the customer record.
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id")
      .eq("email", customer.email)
      .maybeSingle();

    let customerId = existingCustomer?.id as string | undefined;

    if (!customerId) {
      const { data: newCustomer, error: customerError } = await supabase
        .from("customers")
        .insert({ full_name: customer.fullName, email: customer.email, phone: customer.phone })
        .select("id")
        .single();

      if (customerError || !newCustomer) {
        return NextResponse.json({ error: "Could not create customer record." }, { status: 500 });
      }
      customerId = newCustomer.id;
    }

    // 3. Create the shipping address.
    const { data: newAddress, error: addressError } = await supabase
      .from("addresses")
      .insert({
        customer_id: customerId,
        line1: address.line1,
        line2: address.line2 || null,
        suburb: address.suburb,
        city: address.city,
        province: address.province,
        postal_code: address.postalCode || null,
      })
      .select("id")
      .single();

    if (addressError || !newAddress) {
      return NextResponse.json({ error: "Could not save shipping address." }, { status: 500 });
    }

    // 4. Create the order (status: pending) and its line items.
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: customerId,
        status: "pending",
        subtotal,
        shipping_fee: safeShippingFee,
        total,
        shipping_address_id: newAddress.id,
      })
      .select("id, order_number")
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Could not create order." }, { status: 500 });
    }

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));

    if (itemsError) {
      return NextResponse.json({ error: "Could not save order items." }, { status: 500 });
    }

    // 5. Initialize the Paystack transaction using the order_number as reference.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const paystackRes = await initializePaystackTransaction({
      email: customer.email,
      amountInRands: total,
      reference: order.order_number,
      callback_url: `${siteUrl}/checkout/success?reference=${order.order_number}`,
      metadata: { order_id: order.id, order_number: order.order_number },
    });

    if (!paystackRes.status) {
      return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
    }

    await supabase
      .from("orders")
      .update({ paystack_reference: order.order_number })
      .eq("id", order.id);

    return NextResponse.json({ authorizationUrl: paystackRes.data.authorization_url });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
