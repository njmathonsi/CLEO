import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.product_images?.[0]?.url ?? "/placeholder.jpg";
  const onSale = product.compare_at_price && product.compare_at_price > product.price;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-cream border border-gold/20">
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {onSale && (
          <span className="absolute top-3 left-3 bg-gold text-charcoal text-xs font-bold px-2 py-1 uppercase tracking-wide">
            Sale
          </span>
        )}
      </div>
      <div className="mt-3">
        <h3 className="font-serif text-charcoal text-lg leading-tight">{product.name}</h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-gold-dark font-semibold">R{product.price.toFixed(0)}</span>
          {onSale && (
            <span className="text-sm text-charcoal/40 line-through">
              R{product.compare_at_price!.toFixed(0)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
