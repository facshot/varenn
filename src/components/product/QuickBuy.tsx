"use client";
import Link from "next/link";
import { getProduct } from "@/config/catalog";
import { useUi } from "@/store/ui";
import { money } from "@/lib/format";
import { Dialog } from "../ui/Dialog";
import { ProductImage } from "./ProductImage";
import { PurchasePanel, usePurchase } from "./PurchasePanel";
import type { Product } from "@/lib/types";

/** Quick-buy sheet opened from catalog cards. */
export function QuickBuy() {
  const slug = useUi((s) => s.quickBuy);
  const close = useUi((s) => s.setQuickBuy);
  const product = slug ? getProduct(slug) : undefined;
  return (
    <Dialog open={!!product} onClose={() => close(null)} title="Compra rápida" side="right" testId="quick-buy">
      {product && <QuickBuyBody key={product.slug} product={product} onDone={() => close(null)} />}
    </Dialog>
  );
}

function QuickBuyBody({ product, onDone }: { product: Product; onDone: () => void }) {
  const purchase = usePurchase(product);
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="relative aspect-[4/5] bg-stone">
        <ProductImage media={purchase.color.media[0]} color={purchase.color.hex} sizes="460px" />
      </div>
      <div className="p-5 md:p-7">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-medium tracking-[-0.02em]">{product.name}</h3>
          <span className="tabular-nums">{money(product.price)}</span>
        </div>
        <PurchasePanel product={product} purchase={purchase} variant="compact" idPrefix="qb" onAdded={onDone} />
        <Link href={`/product/${product.slug}`} onClick={onDone} className="label mt-6 inline-block link-draw">
          Ver ficha completa
        </Link>
      </div>
    </div>
  );
}
