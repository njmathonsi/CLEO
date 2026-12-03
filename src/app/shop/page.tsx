import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Product, Category } from "@/lib/types";
import Link from "next/link";

export const revalidate = 60;

async function getShopData(categorySlug?: string) {
  const supabase = createClient();

  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (categorySlug) {
    const cat = (categories ?? []).find((c) => c.slug === categorySlug);
    if (cat) query = query.eq("category_id", cat.id);
  }

  const { data: products } = await query;

  return {
    categories: (categories ?? []) as Category[],
    products: (products ?? []) as Product[],
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const { categories, products } = await getShopData(searchParams.category);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl text-charcoal">Shop All</h1>
        <p className="text-charcoal/60 mt-2 text-sm">
          {products.length} {products.length === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-12">
        <Link
          href="/shop"
          className={`px-4 py-2 text-xs uppercase tracking-widest border ${
            !searchParams.category
              ? "bg-charcoal text-cream border-charcoal"
              : "border-charcoal/20 text-charcoal hover:border-gold"
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className={`px-4 py-2 text-xs uppercase tracking-widest border ${
              searchParams.category === c.slug
                ? "bg-charcoal text-cream border-charcoal"
                : "border-charcoal/20 text-charcoal hover:border-gold"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="text-center text-charcoal/60 py-20">
          No products here yet — new stock drops soon.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
