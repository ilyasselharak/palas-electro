"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/use-saved-products";
import { useMounted } from "@/hooks/use-mounted";
import { Link, useI18n } from "@/i18n/client";
import { plural } from "@/i18n/fmt";

/** Header action: icon, with a small label under it from lg up. */
export const headerAction = "relative inline-flex h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 text-foreground/85 transition-colors hover:bg-muted hover:text-foreground lg:h-14 lg:min-w-16 lg:px-2";
export const headerLabel = "hidden text-[11px] font-medium leading-none lg:block";
export const headerBadge = "price absolute top-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-5 text-primary-foreground ltr:right-0 rtl:left-0 lg:top-1 ltr:lg:right-2 rtl:lg:left-2";

export function WishlistLink() {
  const { t, locale } = useI18n();
  const mounted = useMounted();
  const count = useWishlist((s) => s.ids.length);
  const n = mounted ? count : 0;
  return (
    <Link href="/favoris" className={`${headerAction} max-sm:hidden`} aria-label={plural(locale, n, t.wishlist.headerLabel)}>
      <Heart className="size-5.5" strokeWidth={1.8} aria-hidden />
      <span className={headerLabel} aria-hidden>{t.header.favorites}</span>
      {n > 0 ? <span className={headerBadge}>{n}</span> : null}
    </Link>
  );
}
