import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = { title: "Colección", description: "Catálogo completo de la colección Studio 01." };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ShopView />
    </Suspense>
  );
}
