const PAYSTACK_BASE = "https://api.paystack.co";

export async function initializePaystackTransaction(params: {
  email: string;
  amountInRands: number;
  reference: string;
  callback_url: string;
  metadata?: Record<string, unknown>;
}) {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountInRands * 100), // Paystack expects kobo/cents
      currency: "ZAR",
      reference: params.reference,
      callback_url: params.callback_url,
      metadata: params.metadata,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Paystack init failed: ${errText}`);
  }

  return res.json() as Promise<{
    status: boolean;
    message: string;
    data: { authorization_url: string; access_code: string; reference: string };
  }>;
}

export async function verifyPaystackTransaction(reference: string) {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Paystack verify failed: ${errText}`);
  }

  return res.json() as Promise<{
    status: boolean;
    message: string;
    data: { status: string; reference: string; amount: number; customer: { email: string } };
  }>;
}
