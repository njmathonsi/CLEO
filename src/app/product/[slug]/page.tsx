import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import AddToCartPanel from "./AddToCartPanel";

async function getProduct(slug: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  return data as Product | null;
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const images = [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const mainImage = images[0]?.url ?? "/placeholder.jpg";

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-3">
          <div className="relative aspect-[3/4] bg-white border border-neutral-200">
            <Image src={mainImage} alt={product.name} fill className="object-cover" priority />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.slice(1).map((img) => (
                <div key={img.id} className="relative aspect-square bg-white border border-neutral-200">
                  <Image src={img.url} alt={img.alt ?? product.name} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.categories && (
            <p className="text-xs uppercase tracking-widest text-accent mb-2">
              {product.categories.name}
            </p>
          )}
          <h1 className="font-serif text-3xl md:text-4xl text-charcoal mb-4">{product.name}</h1>
          {product.description && (
            <p className="text-charcoal/70 mb-8 leading-relaxed">{product.description}</p>
          )}
          <AddToCartPanel product={product} />
        </div>
      </div>
    </div>
  );
}
