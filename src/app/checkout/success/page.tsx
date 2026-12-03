import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyPaystackTransaction } from "@/lib/paystack";
import ClearCart from "./ClearCart";

async function getOrderStatus(reference: string) {
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("paystack_reference", reference)
    .maybeSingle();

  if (!order) return null;

  // Fallback: if the webhook hasn't landed yet, verify directly so the
  // customer isn't left staring at "pending" for a payment that succeeded.
  if (order.status === "pending") {
    try {
      const verification = await verifyPaystackTransaction(reference);
      if (verification.data.status === "success") {
        await supabase
          .from("orders")
          .update({ status: "paid", paystack_verified_at: new Date().toISOString() })
          .eq("id", order.id)
          .neq("status", "paid");
        order.status = "paid";
      }
    } catch {
      // swallow — webhook will reconcile shortly
    }
  }

  return order;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { reference?: string };
}) {
  const reference = searchParams.reference;
  const order = reference ? await getOrderStatus(reference) : null;

  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <ClearCart />
      {!order ? (
        <>
          <h1 className="font-serif text-3xl text-charcoal mb-4">We couldn&apos;t find that order</h1>
          <p className="text-charcoal/60 mb-8">
            If you completed a payment, please check your email or WhatsApp us your reference number.
          </p>
        </>
      ) : order.status === "paid" ? (
        <>
          <h1 className="font-serif text-3xl text-charcoal mb-2">Thank you! 🎉</h1>
          <p className="text-charcoal/70 mb-1">
            Order <span className="font-semibold">{order.order_number}</span> is confirmed.
          </p>
          <p className="text-charcoal/60 mb-8">
            Total paid: <span className="font-semibold">R{Number(order.total).toFixed(0)}</span> —
            you&apos;ll receive delivery updates by email/WhatsApp.
          </p>
        </>
      ) : (
        <>
          <h1 className="font-serif text-3xl text-charcoal mb-4">Payment processing…</h1>
          <p className="text-charcoal/60 mb-8">
            We&apos;re confirming your payment with Paystack — this page will update shortly.
            Reference: {order.order_number}
          </p>
        </>
      )}
      <Link
        href="/shop"
        className="inline-block bg-charcoal text-cream px-8 py-3 uppercase tracking-widest text-sm hover:bg-gold-dark"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
