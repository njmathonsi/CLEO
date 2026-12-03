"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cartStore";

export default function ClearCart() {
  const clear = useCartStore((s) => s.clear);
  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
