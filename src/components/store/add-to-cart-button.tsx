"use client";

import { ShoppingBag, ShoppingCart, Check } from "lucide-react";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import { useCart, type CartLine } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/fmt";

type Props = {
  product: Omit<CartLine, "quantity">;
  quantity?: number;
  variant?: "icon" | "card" | "full";
  className?: string;
};

/** Icon that swaps with a short spring when the product is added (Motion; instant under reduced motion). */
function SwapIcon({ added, idle }: { added: boolean; idle: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.span
        key={added ? "added" : "idle"}
        initial={{ scale: 0.4, opacity: 0, rotate: added ? -45 : 0 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        exit={{ scale: 0.4, opacity: 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 26 }}
        className="inline-flex"
        aria-hidden
      >
        {added ? <Check /> : idle}
      </m.span>
    </AnimatePresence>
  );
}

export function AddToCartButton({ product, quantity = 1, variant = "full", className }: Props) {
  const { t } = useI18n();
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const outOfStock = product.maxQuantity <= 0;

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    add(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (variant === "icon") {
    return (
      <Button
        type="button"
        size="icon-lg"
        onClick={onClick}
        disabled={outOfStock}
        aria-label={outOfStock ? t.common.outOfStock : fmt(t.product.addNamed, { name: product.name })}
        className={cn("size-10 rounded-md bg-primary text-primary-foreground shadow-none hover:bg-brand-hover disabled:bg-muted disabled:text-muted-foreground", className)}
      >
        <SwapIcon added={added} idle={<ShoppingCart />} />
      </Button>
    );
  }

  if (variant === "card") {
    // Product cards: full-width, 44px tall, short label so it fits two cards per row on phones.
    return (
      <Button
        type="button"
        onClick={onClick}
        disabled={outOfStock}
        aria-label={outOfStock ? t.common.outOfStock : fmt(t.product.addNamed, { name: product.name })}
        className={cn("h-10 w-full rounded-md bg-primary text-[13px] font-semibold sm:h-11 sm:text-sm text-primary-foreground shadow-none hover:bg-brand-hover disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100", className)}
      >
        <SwapIcon added={added} idle={<ShoppingCart />} />
        <span aria-live="polite">{outOfStock ? t.common.outOfStock : added ? t.product.added : t.product.addShort}</span>
      </Button>
    );
  }

  return (
    <Button type="button" onClick={onClick} disabled={outOfStock} className={cn("h-12 rounded-lg bg-primary text-base font-semibold text-primary-foreground hover:bg-brand-hover disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100", className)}>
      <SwapIcon added={added} idle={<ShoppingBag />} />
      {outOfStock ? t.common.outOfStock : added ? t.product.added : t.product.addToCart}
    </Button>
  );
}
