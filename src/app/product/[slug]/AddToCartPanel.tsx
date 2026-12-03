"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/cartStore";
import type { Product } from "@/lib/types";

export default function AddToCartPanel({ product }: { product: Product }) {
  const variants = product.product_variants ?? [];
  const hasVariants = variants.length > 0;
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    hasVariants ? variants[0].id : null
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addLine = useCartStore((s) => s.addLine);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? null;
  const outOfStock = hasVariants ? (selectedVariant?.stock_qty ?? 0) <= 0 : false;
  const price = selectedVariant?.price_override ?? product.price;
  const image = product.product_images?.[0]?.url ?? null;

  const handleAdd = () => {
    if (outOfStock) return;
    const label = selectedVariant
      ? [selectedVariant.size, selectedVariant.color].filter(Boolean).join(" / ")
      : null;

    addLine({
      productId: product.id,
      variantId: selectedVariantId,
      name: product.name,
      variantLabel: label,
      price,
      image,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-2xl font-semibold text-gold-dark">R{price.toFixed(0)}</p>
      </div>

      {hasVariants && (
        <div>
          <label className="text-xs uppercase tracking-widest text-charcoal/60">
            Size / Option
          </label>
          <div className="flex flex-wrap gap-2 mt-2">
            {variants.map((v) => {
              const label = [v.size, v.color].filter(Boolean).join(" / ") || "Standard";
              const disabled = v.stock_qty <= 0;
              return (
                <button
                  key={v.id}
                  disabled={disabled}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`px-4 py-2 text-sm border transition-colors ${
                    selectedVariantId === v.id
                      ? "bg-charcoal text-cream border-charcoal"
                      : "border-charcoal/20 text-charcoal hover:border-gold"
                  } ${disabled ? "opacity-30 cursor-not-allowed line-through" : ""}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="text-xs uppercase tracking-widest text-charcoal/60">Quantity</label>
        <div className="flex items-center gap-3 mt-2">
          <button
            className="w-9 h-9 border border-charcoal/20"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <span className="w-6 text-center">{quantity}</span>
          <button
            className="w-9 h-9 border border-charcoal/20"
            onClick={() => setQuantity((q) => q + 1)}
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={handleAdd}
        disabled={outOfStock}
        className={`w-full py-4 uppercase tracking-widest text-sm font-semibold transition-colors ${
          outOfStock
            ? "bg-charcoal/20 text-charcoal/40 cursor-not-allowed"
            : "bg-charcoal text-cream hover:bg-gold-dark"
        }`}
      >
        {outOfStock ? "Out of Stock" : added ? "Added to Bag ✓" : "Add to Bag"}
      </button>
    </div>
  );
}
