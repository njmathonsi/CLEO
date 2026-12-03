"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/cartStore";

const PROVINCES = [
  "Mpumalanga",
  "Gauteng",
  "Limpopo",
  "KwaZulu-Natal",
  "Western Cape",
  "Eastern Cape",
  "Free State",
  "North West",
  "Northern Cape",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotal } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    suburb: "",
    city: "",
    province: "Mpumalanga",
    postalCode: "",
  });

  const shippingFee = subtotal() > 0 ? 80 : 0;
  const total = subtotal() + shippingFee;

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
          },
          address: {
            line1: form.line1,
            line2: form.line2,
            suburb: form.suburb,
            city: form.city,
            province: form.province,
            postalCode: form.postalCode,
          },
          lines: lines.map((l) => ({
            productId: l.productId,
            variantId: l.variantId,
            quantity: l.quantity,
          })),
          shippingFee,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError("Could not reach the server. Please check your connection and try again.");
      setLoading(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-4">Your bag is empty</h1>
        <p className="text-charcoal/60">Add something to your bag before checking out.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 grid md:grid-cols-3 gap-12">
      <form onSubmit={handleSubmit} className="md:col-span-2 space-y-8">
        <div>
          <h2 className="font-serif text-2xl text-charcoal mb-4">Contact</h2>
          <div className="grid grid-cols-2 gap-4">
            <input
              required
              placeholder="Full name"
              className="col-span-2 border border-charcoal/20 px-4 py-3 bg-white"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
            />
            <input
              required
              type="email"
              placeholder="Email"
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
            <input
              required
              placeholder="Phone (WhatsApp)"
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </div>
        </div>

        <div>
          <h2 className="font-serif text-2xl text-charcoal mb-4">Delivery Address</h2>
          <div className="grid grid-cols-2 gap-4">
            <input
              required
              placeholder="Address line 1"
              className="col-span-2 border border-charcoal/20 px-4 py-3 bg-white"
              value={form.line1}
              onChange={(e) => update("line1", e.target.value)}
            />
            <input
              placeholder="Address line 2 (optional)"
              className="col-span-2 border border-charcoal/20 px-4 py-3 bg-white"
              value={form.line2}
              onChange={(e) => update("line2", e.target.value)}
            />
            <input
              required
              placeholder="Suburb"
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.suburb}
              onChange={(e) => update("suburb", e.target.value)}
            />
            <input
              required
              placeholder="City / Town"
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
            <select
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.province}
              onChange={(e) => update("province", e.target.value)}
            >
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              placeholder="Postal code"
              className="border border-charcoal/20 px-4 py-3 bg-white"
              value={form.postalCode}
              onChange={(e) => update("postalCode", e.target.value)}
            />
          </div>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-charcoal text-white uppercase tracking-widest text-sm font-semibold hover:bg-accent disabled:opacity-50"
        >
          {loading ? "Redirecting to secure payment…" : `Pay R${total.toFixed(0)} with Paystack`}
        </button>
      </form>

      <div className="bg-white border border-neutral-200 p-6 h-fit">
        <h2 className="font-serif text-xl text-charcoal mb-4">Order Summary</h2>
        <div className="space-y-3 mb-4">
          {lines.map((l) => (
            <div key={`${l.productId}-${l.variantId}`} className="flex justify-between text-sm">
              <span className="text-charcoal/80">
                {l.name} {l.variantLabel ? `(${l.variantLabel})` : ""} × {l.quantity}
              </span>
              <span className="text-charcoal font-medium">R{(l.price * l.quantity).toFixed(0)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>R{subtotal().toFixed(0)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>R{shippingFee.toFixed(0)}</span>
          </div>
          <div className="flex justify-between font-semibold text-lg text-charcoal pt-2 border-t border-neutral-200">
            <span>Total</span>
            <span>R{total.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
