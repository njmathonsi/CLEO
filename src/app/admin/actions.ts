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

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name,
      slug,
      price,
      description,
      category_id: categoryId,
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
