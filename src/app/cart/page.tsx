"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/cartStore";

export default function CartPage() {
  const { lines, removeLine, setQuantity, subtotal } = useCartStore();
  const total = subtotal();

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-4">Your bag is empty</h1>
        <Link
          href="/shop"
          className="inline-block mt-4 bg-charcoal text-cream px-8 py-3 uppercase tracking-widest text-sm hover:bg-gold-dark"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-serif text-3xl text-charcoal mb-8">Your Bag</h1>

      <div className="divide-y divide-gold/20">
        {lines.map((line) => (
          <div key={`${line.productId}-${line.variantId}`} className="flex gap-5 py-5">
            <div className="relative w-24 h-32 bg-white border border-gold/20 flex-shrink-0">
              {line.image && <Image src={line.image} alt={line.name} fill className="object-cover" />}
            </div>
            <div className="flex-1">
              <p className="font-serif text-lg text-charcoal">{line.name}</p>
              {line.variantLabel && <p className="text-sm text-charcoal/50">{line.variantLabel}</p>}
              <p className="text-gold-dark font-semibold mt-1">R{line.price.toFixed(0)}</p>
              <div className="flex items-center gap-3 mt-3">
                <button
                  className="w-8 h-8 border border-charcoal/20"
                  onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)}
                >
                  −
                </button>
                <span className="w-6 text-center">{line.quantity}</span>
                <button
                  className="w-8 h-8 border border-charcoal/20"
                  onClick={() => setQuantity(line.productId, line.variantId, line.quantity + 1)}
                >
                  +
                </button>
                <button
                  className="ml-auto text-xs text-charcoal/40 hover:text-red-600 underline"
                  onClick={() => removeLine(line.productId, line.variantId)}
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="text-right font-semibold text-charcoal">
              R{(line.price * line.quantity).toFixed(0)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex justify-end">
        <div className="w-full max-w-sm space-y-3">
          <div className="flex justify-between text-lg font-semibold text-charcoal">
            <span>Subtotal</span>
            <span>R{total.toFixed(0)}</span>
          </div>
          <p className="text-xs text-charcoal/50">Shipping calculated at checkout.</p>
          <Link
            href="/checkout"
            className="block text-center py-4 bg-charcoal text-cream uppercase tracking-widest text-sm font-semibold hover:bg-gold-dark"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
