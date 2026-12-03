"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCartStore } from "@/lib/cartStore";
import type { Category } from "@/lib/types";

export default function Navbar({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const itemCount = useCartStore((s) => s.itemCount());
  const open = useCartStore((s) => s.open);
  const [q, setQ] = useState("");

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="bg-charcoal text-white text-xs text-center py-2 tracking-wide">
        New styles dropping weekly · Same-week delivery across Mpumalanga · Pay securely with Paystack
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 h-16 flex items-center gap-4">
        <Link href="/" className="font-extrabold text-xl md:text-2xl tracking-tight text-charcoal shrink-0">
          CLEO<span className="text-accent"> FASHION</span>
        </Link>

        <form onSubmit={onSearch} className="flex-1 max-w-xl mx-auto">
          <div className="flex border border-charcoal rounded-full overflow-hidden">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search dresses, jumpsuits, denim…"
              className="flex-1 px-4 py-2 text-sm outline-none bg-white"
            />
            <button className="bg-charcoal text-white px-5 text-sm font-semibold hover:bg-accent transition-colors">
              Search
            </button>
          </div>
        </form>

        <button
          onClick={open}
          className="relative shrink-0 text-charcoal hover:text-accent transition-colors"
          aria-label="Open cart"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 6h15l-1.5 9h-12L6 6Z" />
            <path d="M6 6 5 3H2" />
            <circle cx="9" cy="20" r="1.4" fill="currentColor" />
            <circle cx="17" cy="20" r="1.4" fill="currentColor" />
          </svg>
          {itemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-accent text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>
      </div>

      <nav className="border-t border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex gap-6 overflow-x-auto no-scrollbar text-sm font-semibold uppercase tracking-wide whitespace-nowrap">
          <Link href="/shop" className="py-3 hover:text-accent">All</Link>
          <Link href="/shop?sale=1" className="py-3 text-accent">Sale</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className="py-3 hover:text-accent">
              {c.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
