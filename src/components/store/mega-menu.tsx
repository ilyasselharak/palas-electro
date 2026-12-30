import { ChevronDown, LayoutGrid } from "lucide-react";
import { StoreImage } from "@/components/shared/store-image";
import { CategoryIcon } from "@/components/shared/category-icon";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/client";
import { fmt, plural } from "@/i18n/fmt";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { Locale } from "@/i18n/config";

export type MegaCategory = {
  id: string;
  slug: string;
  label: string;
  icon: string | null;
  count: number;
  cover: { key: string; alt: string | null } | null;
  children: { id: string; slug: string; label: string }[];
};

const panel =
  "invisible absolute inset-x-0 top-full z-50 border-y bg-popover opacity-0 shadow-lift transition-[opacity,visibility] duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100";

/**
 * Desktop mega menu, CSS only (hover and keyboard focus-within): no JavaScript shipped.
 * "All categories" opens a photo grid; each category opens its subcategories beside its photo.
 */
export function MegaMenu({ categories, t, locale }: { categories: MegaCategory[]; t: Dictionary; locale: Locale }) {
  return (
    <nav aria-label={t.header.categories} className="relative hidden border-t lg:block">
      <ul className="container-page flex h-12 items-center gap-1">
        <li className="group">
          <button type="button" className="me-3 flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover" aria-haspopup="true">
            <LayoutGrid className="size-4" aria-hidden /> {t.header.allCategories}
          </button>
          <div className={panel}>
            <ul className="container-page grid grid-cols-[repeat(auto-fit,minmax(128px,1fr))] gap-3 py-5">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/categorie/${c.slug}`} className="flex h-full flex-col rounded-lg border bg-card p-3 transition-colors hover:border-brand-strong/50">
                    <span className="stage relative flex aspect-[4/3] items-center justify-center rounded-md">
                      {c.cover ? <StoreImage imageKey={c.cover.key} alt={c.cover.alt ?? c.label} fill sizes="180px" className="object-contain p-2" /> : <CategoryIcon name={c.icon} className="size-9 text-muted-foreground" />}
                    </span>
                    <span className="mt-2.5 text-sm font-semibold leading-tight">{c.label}</span>
                    <span className="price text-xs text-muted-foreground">{plural(locale, c.count, t.home.categoryCount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
        {/* As many categories as fit on one line (no horizontal scroll); all of them stay in "Toutes les catégories". */}
        {categories.map((c, i) => (
          <li key={c.id} className={cn("group", i >= 5 && "hidden xl:block", i >= 7 && "xl:hidden 2xl:block")}>
            <Link href={`/categorie/${c.slug}`} className="flex h-12 items-center gap-1 whitespace-nowrap border-b-2 border-transparent px-2 text-sm font-medium text-foreground/80 transition-colors hover:border-primary hover:text-foreground group-focus-within:border-primary 2xl:px-2.5">
              {c.label}
              {c.children.length ? <ChevronDown className="size-3.5 opacity-50" aria-hidden /> : null}
            </Link>
            {c.children.length ? (
              <div className={panel}>
                <div className="container-page grid grid-cols-[minmax(0,1fr)_280px] gap-10 py-7">
                  <div>
                    <p className="mb-3 text-base font-semibold">{c.label}</p>
                    <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
                      {c.children.map((sub) => (
                        <li key={sub.id}>
                          <Link href={`/categorie/${sub.slug}`} className="block rounded-md py-1.5 text-sm text-foreground/80 hover:text-brand-strong">
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/categorie/${c.slug}`} className="mt-4 inline-block text-sm font-semibold text-brand-strong hover:underline">
                      {fmt(t.header.viewCategory, { name: c.label })}
                    </Link>
                  </div>
                  {c.cover ? (
                    <Link href={`/categorie/${c.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-lg border stage" tabIndex={-1} aria-hidden>
                      <StoreImage imageKey={c.cover.key} alt="" fill sizes="280px" className="object-contain p-4" />
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
          </li>
        ))}
        <li className="ms-auto shrink-0">
          <Link href="/promotions" className="flex h-12 items-center whitespace-nowrap ps-3 text-sm font-semibold text-sale hover:underline">
            {t.header.promotions}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
