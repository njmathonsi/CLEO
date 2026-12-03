"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/cartStore";

export default function CartDrawer() {
  const { lines, isOpen, close, removeLine, setQuantity, subtotal } = useCartStore();
  const total = subtotal();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-charcoal/50 z-50"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transition-transform duration-300 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 h-20 border-b border-neutral-200">
          <h2 className="font-serif text-xl text-charcoal">Your Bag ({lines.length})</h2>
          <button onClick={close} aria-label="Close cart" className="text-charcoal text-2xl leading-none">
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {lines.length === 0 && (
            <p className="text-charcoal/60 text-sm mt-10 text-center">Your bag is empty.</p>
          )}
          {lines.map((line) => (
            <div key={`${line.productId}-${line.variantId}`} className="flex gap-4">
              <div className="relative w-20 h-24 bg-white border border-neutral-200 flex-shrink-0">
                {line.image && (
                  <Image src={line.image} alt={line.name} fill className="object-cover" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-serif text-charcoal">{line.name}</p>
                {line.variantLabel && (
                  <p className="text-xs text-charcoal/50">{line.variantLabel}</p>
                )}
                <p className="text-accent text-sm font-semibold mt-1">R{line.price.toFixed(0)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    className="w-6 h-6 border border-charcoal/20 text-sm"
                    onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="text-sm w-5 text-center">{line.quantity}</span>
                  <button
                    className="w-6 h-6 border border-charcoal/20 text-sm"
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
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-200 px-6 py-5 space-y-3">
          <div className="flex justify-between text-charcoal font-semibold">
            <span>Subtotal</span>
            <span>R{total.toFixed(0)}</span>
          </div>
          <p className="text-xs text-charcoal/50">Shipping calculated at checkout.</p>
          <Link
            href="/checkout"
            onClick={close}
            className={`block text-center py-3 uppercase tracking-widest text-sm font-semibold transition-colors ${
              lines.length === 0
                ? "bg-charcoal/20 text-charcoal/40 pointer-events-none"
                : "bg-charcoal text-white hover:bg-accent"
            }`}
          >
            Checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
