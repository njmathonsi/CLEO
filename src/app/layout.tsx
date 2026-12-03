import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export const metadata: Metadata = {
  title: "CLEO FASHION — On-Trend Women's Fashion, Delivered Fast",
  description:
    "Affordable, on-trend women's fashion sourced smart and sold direct. Jumpsuits, denim, dresses and more — same-week delivery across Mpumalanga.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "CLEO FASHION",
    description: "Affordable, on-trend women's fashion — sourced smart, sold direct.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Navbar />
        <CartDrawer />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
