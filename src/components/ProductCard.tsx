import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.product_images?.[0]?.url ?? "/placeholder.jpg";
  const onSale = !!product.compare_at_price && product.compare_at_price > product.price;
  const pct = onSale ? Math.round((1 - product.price / product.compare_at_price!) * 100) : 0;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {onSale && (
          <span className="absolute top-2 left-2 bg-accent text-white text-xs font-bold px-2 py-1">
            -{pct}%
          </span>
        )}
      </div>
      <div className="mt-2">
        <h3 className="text-sm text-charcoal leading-snug line-clamp-2">{product.name}</h3>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-accent font-bold text-base">R{product.price.toFixed(0)}</span>
          {onSale && (
            <span className="text-xs text-neutral-400 line-through">
              R{product.compare_at_price!.toFixed(0)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
