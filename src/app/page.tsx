import Link from "next/link";
import FlowingMenu from "@/components/FlowingMenu";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Product, Category } from "@/lib/types";

export const revalidate = 60;

const SELECT = "*, product_images(*), product_variants(*), categories(name, slug)";

async function getHomeData() {
  const supabase = createClient();

  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  const { data: newest } = await supabase
    .from("products").select(SELECT).eq("is_active", true)
    .order("created_at", { ascending: false }).limit(10);

  const { data: featured } = await supabase
    .from("products").select(SELECT).eq("is_active", true).eq("is_featured", true).limit(10);

  return {
    categories: (categories ?? []) as Category[],
    newest: (newest ?? []) as Product[],
    featured: (featured ?? []) as Product[],
  };
}

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-3 gap-y-6 md:gap-x-4">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

function SectionHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-end justify-between mb-5">
      <h2 className="text-xl md:text-2xl font-extrabold uppercase tracking-tight">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-accent hover:underline">View all →</Link>
    </div>
  );
}

export default async function HomePage() {
  const { categories, newest, featured } = await getHomeData();

  const menuItems = categories.slice(0, 5).map((c) => ({
    link: `/shop?category=${c.slug}`,
    text: c.name,
    image: c.image_url || "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=60",
  }));

  return (
    <>
      <section className="bg-charcoal text-white">
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-20 text-center">
          <p className="inline-block bg-accent text-white text-xs font-bold px-3 py-1 uppercase tracking-widest mb-4">
            New in · Prices from R120
          </p>
          <h1 className="text-4xl md:text-6xl font-extrabold uppercase leading-tight">
            Trending styles.<br />Tiny prices.
          </h1>
          <p className="mt-4 text-white/70 max-w-lg mx-auto">
            Fresh drops every week, delivered same-week across eMalahleni &amp; Mpumalanga.
          </p>
          <Link href="/shop" className="inline-block mt-8 bg-white text-charcoal px-10 py-3 font-bold uppercase tracking-wider text-sm hover:bg-accent hover:text-white transition-colors">
            Shop now
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 md:px-6 py-10">
        <SectionHead title="Shop by category" href="/shop" />
        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-x-3 gap-y-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className="group text-center">
              <div
                className="mx-auto w-full max-w-[96px] aspect-square rounded-full bg-neutral-100 bg-cover bg-center flex items-center justify-center text-2xl font-extrabold text-neutral-400 group-hover:ring-2 ring-accent transition"
                style={c.image_url ? { backgroundImage: `url(${c.image_url})` } : undefined}
              >
                {!c.image_url && c.name.charAt(0)}
              </div>
              <p className="mt-2 text-xs md:text-sm font-semibold leading-tight group-hover:text-accent">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {menuItems.length > 0 && (
        <section style={{ height: "55vh" }} className="my-6">
          <FlowingMenu items={menuItems} />
        </section>
      )}

      {newest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-6 py-10">
          <SectionHead title="New arrivals" href="/shop" />
          <Grid products={newest} />
        </section>
      )}

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-6 py-10">
          <SectionHead title="Trending now" href="/shop" />
          <Grid products={featured} />
        </section>
      )}

      <section className="border-y border-neutral-200 mt-8">
        <div className="mx-auto max-w-7xl px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-sm">
          {[
            ["Same-week delivery", "Local dispatch"],
            ["Secure payment", "Paystack checkout"],
            ["Honest sizing", "Clear photos & sizes"],
            ["From R120", "No mall markup"],
          ].map(([t, s]) => (
            <div key={t}><p className="font-bold">{t}</p><p className="text-neutral-500 text-xs mt-1">{s}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
