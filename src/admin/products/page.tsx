import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { createProduct, createCategory, toggleProductActive } from "../actions";

export const dynamic = "force-dynamic";

async function getData() {
  const supabase = createServiceClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name), product_images(url)")
    .order("created_at", { ascending: false });
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");
  return { products: products ?? [], categories: categories ?? [] };
}

export default async function AdminProductsPage() {
  const { products, categories } = await getData();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl text-charcoal">Products</h1>
        <Link href="/admin" className="text-sm uppercase tracking-widest text-accent hover:underline">
          ← Dashboard
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2 bg-white border border-neutral-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-charcoal text-white text-xs uppercase tracking-widest">
              <tr>
                <th className="text-left px-4 py-3">Product</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Price</th>
                <th className="text-left px-4 py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.map((p: any) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-charcoal">{p.name}</td>
                  <td className="px-4 py-3 text-charcoal/60">{p.categories?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-charcoal">R{Number(p.price).toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <form
                      action={async () => {
                        "use server";
                        await toggleProductActive(p.id, !p.is_active);
                      }}
                    >
                      <button
                        className={`px-3 py-1 text-xs uppercase tracking-wide border ${
                          p.is_active
                            ? "border-green-600 text-green-700"
                            : "border-charcoal/30 text-charcoal/50"
                        }`}
                      >
                        {p.is_active ? "Active" : "Hidden"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-charcoal/50">
                    No products yet — add your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-neutral-200 p-6 h-fit">
          <h2 className="font-serif text-xl text-charcoal mb-4">Add Product</h2>
          <form action={createProduct} className="space-y-3">
            <input
              required
              name="name"
              placeholder="Product name"
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <input
              name="slug"
              placeholder="URL slug (optional, auto-generated)"
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              name="price"
              placeholder="Price (R)"
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.01"
              name="compareAtPrice"
              placeholder="Old price (R) — optional, shows a sale %"
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isFeatured" /> Show in Trending
            </label>
            <select name="categoryId" className="w-full border border-charcoal/20 px-3 py-2 text-sm">
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              name="description"
              placeholder="Description"
              rows={3}
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <input
              name="imageUrl"
              placeholder="Image URL (Supabase Storage public URL)"
              className="w-full border border-charcoal/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 bg-charcoal text-white uppercase tracking-widest text-xs hover:bg-accent"
            >
              Add Product
            </button>
          </form>
          <p className="text-xs text-charcoal/50 mt-3">
            Upload photos to the <code>product-images</code> bucket in Supabase Storage first, then
            paste the public URL here. Variants (sizes/colours/stock) are managed directly in the
            Supabase Table Editor for now.
          </p>
        </div>

        <div className="bg-white border border-neutral-200 p-6 h-fit">
          <h2 className="font-serif text-xl text-charcoal mb-4">Add Category</h2>
          <form action={createCategory} className="space-y-3">
            <input required name="name" placeholder="Category name (e.g. Tops)" className="w-full border border-charcoal/20 px-3 py-2 text-sm" />
            <input name="imageUrl" placeholder="Image URL (optional, shows in the round icon)" className="w-full border border-charcoal/20 px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-3 bg-charcoal text-white uppercase tracking-widest text-xs hover:bg-accent">
              Add Category
            </button>
          </form>
          <p className="text-xs text-charcoal/50 mt-3">Existing: {categories.map((c) => c.name).join(", ") || "none"}</p>
        </div>
      </div>
    </div>
  );
}
