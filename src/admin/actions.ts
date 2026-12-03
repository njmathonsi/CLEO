"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(orderId: string, status: string) {
  const supabase = createServiceClient();
  await supabase.from("orders").update({ status }).eq("id", orderId);
  revalidatePath("/admin");
}

export async function createProduct(formData: FormData) {
  const supabase = createServiceClient();

  const name = formData.get("name") as string;
  const slug = (formData.get("slug") as string) || name.toLowerCase().replace(/\s+/g, "-");
  const price = parseFloat(formData.get("price") as string);
  const description = formData.get("description") as string;
  const categoryId = (formData.get("categoryId") as string) || null;
  const imageUrl = formData.get("imageUrl") as string;
  const compareRaw = formData.get("compareAtPrice") as string;
  const compareAtPrice = compareRaw ? parseFloat(compareRaw) : null;
  const isFeatured = formData.get("isFeatured") === "on";

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name,
      slug,
      price,
      description,
      category_id: categoryId,
      compare_at_price: compareAtPrice,
      is_featured: isFeatured,
      is_active: true,
    })
    .select("id")
    .single();

  if (!error && product && imageUrl) {
    await supabase.from("product_images").insert({ product_id: product.id, url: imageUrl, sort_order: 0 });
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function toggleProductActive(productId: string, isActive: boolean) {
  const supabase = createServiceClient();
  await supabase.from("products").update({ is_active: isActive }).eq("id", productId);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function createCategory(formData: FormData) {
  const supabase = createServiceClient();
  const name = (formData.get("name") as string).trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const imageUrl = (formData.get("imageUrl") as string) || null;

  const { data: last } = await supabase
    .from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const nextOrder = (last?.[0]?.sort_order ?? 0) + 1;

  await supabase.from("categories").insert({ name, slug, image_url: imageUrl, sort_order: nextOrder });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
}
