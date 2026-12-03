"use client";

import Link from "next/link";
import { useCartStore } from "@/lib/cartStore";

export default function Navbar() {
  const itemCount = useCartStore((s) => s.itemCount());
  const open = useCartStore((s) => s.open);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-gold/30">
      <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl tracking-wide text-charcoal">
          CLEO <span className="text-gold-dark text-sm tracking-[0.3em] align-middle">FASHION</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm uppercase tracking-wider text-charcoal">
          <Link href="/shop" className="hover:text-gold-dark transition-colors">Shop All</Link>
          <Link href="/shop?category=jumpsuits" className="hover:text-gold-dark transition-colors">Jumpsuits</Link>
          <Link href="/shop?category=denim" className="hover:text-gold-dark transition-colors">Denim</Link>
          <Link href="/shop?category=dresses" className="hover:text-gold-dark transition-colors">Dresses</Link>
        </nav>

        <button
          onClick={open}
          className="relative flex items-center gap-2 text-charcoal hover:text-gold-dark transition-colors"
          aria-label="Open cart"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 6h15l-1.5 9h-12L6 6Z" />
            <path d="M6 6 5 3H2" />
            <circle cx="9" cy="20" r="1.4" fill="currentColor" />
            <circle cx="17" cy="20" r="1.4" fill="currentColor" />
          </svg>
          {itemCount > 0 && (
            <span className="absolute -top-2 -right-3 bg-gold text-charcoal text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
