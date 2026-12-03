export type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
};

export type ProductImage = {
  id: string;
  url: string;
  sort_order: number;
  alt: string | null;
};

export type ProductVariant = {
  id: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  stock_qty: number;
  price_override: number | null;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  is_active: boolean;
  is_featured: boolean;
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  categories?: { name: string; slug: string } | null;
};

export type CartLine = {
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  price: number;
  image: string | null;
  quantity: number;
};
