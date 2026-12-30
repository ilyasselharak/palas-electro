import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { StoreImage } from "@/components/shared/store-image";
import { Price } from "@/components/store/price";
import { Link } from "@/i18n/client";
import { localName, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@convex/lib/products";

type Banner = { imageKey: string; title: string; subtitle: string | null; href: string; cta: string };

type Props = {
  locale: Locale;
  eyebrow: string;
  h1: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  /** Store promises built from real settings (free-delivery threshold, cash on delivery). */
  notes: string[];
  products: ProductCardData[];
  banner: Banner | null;
  viewProduct: string;
};

function BannerHref({ href, className, children, label }: { href: string; className?: string; children: React.ReactNode; label?: string }) {
  if (/^https?:/.test(href)) return <a href={href} className={className} aria-label={label}>{children}</a>;
  return <Link href={href.startsWith("/") ? href : `/${href}`} className={className} aria-label={label}>{children}</Link>;
}

/**
 * Home hero: the page's only <h1>, one lead line, two actions and the real store promises on the left;
 * real catalogue products on white on the right (or the admin's hero banner when one is live).
 * Server-rendered, no animation, the first product photo is the LCP image (priority).
 */
export function HomeHero({ locale, eyebrow, h1, lead, primary, secondary, notes, products, banner, viewProduct }: Props) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [main, ...side] = products;

  return (
    <section className="border-b bg-surface">
      <div className="container-page grid items-center gap-8 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14 lg:py-14">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-brand-strong">{eyebrow}</p>
          <h1 className="mt-3 text-[1.75rem] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[2.75rem]">{h1}</h1>
          <p className="mt-4 text-[15px] leading-7 text-muted-foreground sm:text-[17px]">{lead}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={primary.href} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 max-sm:w-full text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-brand-hover">
              {primary.label}
              <Arrow className="size-4" aria-hidden />
            </Link>
            <Link href={secondary.href} className="inline-flex h-12 items-center justify-center rounded-lg border border-input bg-background px-6 max-sm:w-full text-[15px] font-semibold text-foreground transition-colors hover:border-foreground/40">
              {secondary.label}
            </Link>
          </div>
          {notes.length ? (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80">
              {notes.map((n) => (
                <li key={n} className="flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full bg-success/10 text-success"><Check className="size-3.5" strokeWidth={2.5} aria-hidden /></span>
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {banner ? (
          <BannerHref href={banner.href} label={banner.title} className="group relative block overflow-hidden rounded-xl border bg-background">
            <span className="relative block aspect-[16/10]">
              <StoreImage imageKey={banner.imageKey} alt={banner.title} fill priority sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
            </span>
            <span className="flex items-center justify-between gap-3 border-t bg-background p-4">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{banner.title}</span>
                {banner.subtitle ? <span className="block truncate text-sm text-muted-foreground">{banner.subtitle}</span> : null}
              </span>
              <span className="shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{banner.cta}</span>
            </span>
          </BannerHref>
        ) : main ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1.3fr_1fr] lg:grid-rows-2">
            {[main, ...side].slice(0, 3).map((p, i) => {
              const name = localName(locale, p);
              return (
                <li key={p.id} className={cn(i === 0 && "col-span-2 lg:col-span-1 lg:row-span-2")}>
                  <Link href={`/produit/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border bg-background transition-colors hover:border-foreground/25">
                    <span className={cn("stage relative block", i === 0 ? "aspect-[16/10] lg:aspect-auto lg:min-h-[320px] lg:flex-1" : "aspect-[4/3]")}>
                      <StoreImage
                        imageKey={p.images[0]?.key}
                        alt={(locale === "ar" && p.images[0]?.altAr) || p.images[0]?.alt || name}
                        fill
                        priority={i === 0}
                        sizes={i === 0 ? "(min-width: 1024px) 400px, 92vw" : "(min-width: 1024px) 280px, 45vw"}
                        className="object-contain p-4 sm:p-6"
                      />
                    </span>
                    <span className="flex items-end justify-between gap-3 border-t px-3 py-2.5 sm:px-4 sm:py-3">
                      <span className="min-w-0">
                        <span className={cn("line-clamp-1 font-medium", i === 0 ? "text-sm sm:text-[15px]" : "text-xs sm:text-sm")}>{name}</span>
                        <Price price={p.price} compareAtPrice={p.compareAtPrice} size={i === 0 ? "md" : "sm"} className={cn(i > 0 && "[&_s]:hidden")} />
                      </span>
                      {i === 0 ? (
                        <span className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand-strong sm:inline-flex">
                          {viewProduct} <Arrow className="size-4" aria-hidden />
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
