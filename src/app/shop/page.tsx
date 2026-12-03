import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Product, Category } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Params = { category?: string; q?: string; sort?: string; sale?: string };

async function getShopData(p: Params) {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");
  const cats = (categories ?? []) as Category[];

  let query = supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .eq("is_active", true);

  const activeCat = cats.find((c) => c.slug === p.category);
  if (activeCat) query = query.eq("category_id", activeCat.id);
  if (p.q) query = query.ilike("name", `%${p.q.replace(/[%,]/g, "")}%`);

  if (p.sort === "price_asc") query = query.order("price", { ascending: true });
  else if (p.sort === "price_desc") query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data } = await query;
  let products = (data ?? []) as Product[];
  if (p.sale) products = products.filter((x) => x.compare_at_price && x.compare_at_price > x.price);

  return { products, activeCat };
}

export default async function ShopPage({ searchParams }: { searchParams: Params }) {
  const { products, activeCat } = await getShopData(searchParams);

  const href = (sort: string) => {
    const qs = new URLSearchParams();
    if (searchParams.category) qs.set("category", searchParams.category);
    if (searchParams.q) qs.set("q", searchParams.q);
    if (searchParams.sale) qs.set("sale", searchParams.sale);
    if (sort) qs.set("sort", sort);
    return `/shop?${qs.toString()}`;
  };

  const title = searchParams.q
    ? `Results for “${searchParams.q}”`
    : searchParams.sale ? "Sale" : activeCat?.name ?? "All products";

  const sorts = [["", "Newest"], ["price_asc", "Price ↑"], ["price_desc", "Price ↓"]];

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold uppercase tracking-tight">{title}</h1>
          <p className="text-sm text-neutral-500 mt-1">{products.length} {products.length === 1 ? "item" : "items"}</p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          {sorts.map(([val, label]) => (
            <Link
              key={val}
              href={href(val)}
              className={`px-3 py-2 border ${
                (searchParams.sort ?? "") === val ? "bg-charcoal text-white border-charcoal" : "border-neutral-300 hover:border-charcoal"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <p className="text-center text-neutral-500 py-24">Nothing here yet — new stock drops soon.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-3 gap-y-6 md:gap-x-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
