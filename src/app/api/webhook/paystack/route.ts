import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyPaystackTransaction } from "@/lib/paystack";

// Paystack webhook: configure this URL (https://yourdomain.com/api/webhook/paystack)
// in the Paystack Dashboard under Settings > API Keys & Webhooks.
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  const expectedSignature = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY || "")
    .update(rawBody)
    .digest("hex");

  if (!signature || signature !== expectedSignature) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "charge.success") {
    const reference = event.data.reference as string;

    // Always re-verify server-to-server with Paystack rather than trusting the webhook body alone.
    const verification = await verifyPaystackTransaction(reference);

    if (verification.data.status === "success") {
      const supabase = createServiceClient();

      await supabase
        .from("orders")
        .update({
          status: "paid",
          paystack_verified_at: new Date().toISOString(),
        })
        .eq("paystack_reference", reference)
        .neq("status", "paid"); // idempotent — won't double-decrement stock on retries
    }
  }

  return NextResponse.json({ received: true });
}
