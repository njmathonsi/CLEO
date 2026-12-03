import Link from "next/link";
import FlowingMenu from "@/components/FlowingMenu";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Product, Category } from "@/lib/types";

export const revalidate = 60;

async function getHomeData() {
  const supabase = createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  const { data: featured } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .eq("is_active", true)
    .eq("is_featured", true)
    .limit(8);

  return {
    categories: (categories ?? []) as Category[],
    featured: (featured ?? []) as Product[],
  };
}

export default async function HomePage() {
  const { categories, featured } = await getHomeData();

  const menuItems = categories.map((c) => ({
    link: `/shop?category=${c.slug}`,
    text: c.name,
    image: c.image_url || "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=60",
  }));

  return (
    <>
      {/* Hero */}
      <section className="relative bg-charcoal text-cream">
        <div className="mx-auto max-w-7xl px-6 py-24 md:py-32 text-center">
          <p className="uppercase tracking-[0.35em] text-gold text-xs md:text-sm mb-5">
            New drops every week
          </p>
          <h1 className="font-serif text-4xl md:text-6xl leading-tight max-w-3xl mx-auto">
            Trend-accurate fashion, without the mall markup.
          </h1>
          <p className="mt-6 text-cream/70 max-w-xl mx-auto">
            Jumpsuits, denim, dresses and more — priced from R120, delivered same-week
            across eMalahleni &amp; Mpumalanga.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/shop"
              className="bg-gold text-charcoal px-8 py-3 uppercase tracking-widest text-sm font-semibold hover:bg-cream transition-colors"
            >
              Shop the Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Category showcase — FlowingMenu */}
      {menuItems.length > 0 && (
        <section style={{ height: "70vh" }} className="border-y border-gold/30">
          <FlowingMenu items={menuItems} />
        </section>
      )}

      {/* Trust badges */}
      <section className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {[
          ["Same-week delivery", "Local dispatch across Mpumalanga"],
          ["Secure payment", "Paystack-protected checkout"],
          ["Real sizing", "Honest photos, clear size guides"],
          ["From R120", "New trend drops, no mall markup"],
        ].map(([title, sub]) => (
          <div key={title}>
            <p className="font-serif text-lg text-charcoal">{title}</p>
            <p className="text-xs text-charcoal/60 mt-1">{sub}</p>
          </div>
        ))}
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-3xl text-charcoal">Best Sellers</h2>
            <Link href="/shop" className="text-sm uppercase tracking-widest text-gold-dark hover:underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
