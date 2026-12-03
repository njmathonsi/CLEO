import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { createPublicClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "CLEO FASHION — On-Trend Women's Fashion, Delivered Fast",
  description:
    "Affordable, on-trend fashion sourced smart and sold direct. Dresses, jumpsuits, denim and more — same-week delivery across Mpumalanga.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "CLEO FASHION",
    description: "Affordable, on-trend fashion — sourced smart, sold direct.",
    type: "website",
  },
};

export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = createPublicClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  const categories = (data ?? []) as Category[];

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Navbar categories={categories} />
        <CartDrawer />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
