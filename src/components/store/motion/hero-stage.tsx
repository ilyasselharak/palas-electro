"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, BadgePercent } from "lucide-react";
import { StoreImage } from "@/components/shared/store-image";
import { Price } from "@/components/store/price";
import { ShowroomCanvas } from "@/components/store/motion/showroom-canvas";
import { Link, useI18n } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@convex/lib/products";

gsap.registerPlugin(useGSAP);

type Banner = { imageKey: string; title: string; subtitle: string | null; href: string; cta: string };

type Props = {
  eyebrow: string;
  h1: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  notes: string;
  stats: { value: string; label: string }[];
  products: ProductCardData[];
  banner: Banner | null;
};

function BannerHref({ href, className, children, label }: { href: string; className?: string; children: React.ReactNode; label?: string }) {
  if (/^https?:/.test(href)) return <a href={href} className={className} aria-label={label}>{children}</a>;
  return <Link href={href.startsWith("/") ? href : `/${href}`} className={className} aria-label={label}>{children}</Link>;
}

/**
 * "The future of home technology" hero: ambient Three.js showroom behind, editorial headline, and real
 * catalogue products on lit plinths (or the admin's hero banner). GSAP intro timeline ≤ 1.1s; with
 * reduced motion everything is simply shown (globals.css).
 */
export function HeroStage({ eyebrow, h1, lead, primary, secondary, notes, stats, products, banner }: Props) {
  const { locale } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(ref);
        q("[data-intro]").forEach((el: Element) => el.classList.add("is-animated"));
        gsap
          .timeline({ defaults: { ease: "expo.out", duration: 0.7 } })
          .fromTo(q("[data-intro='eyebrow']"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 })
          .fromTo(q("[data-intro='word']"), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06 }, "-=0.3")
          .fromTo(q("[data-intro='lead']"), { y: 16, opacity: 0 }, { y: 0, opacity: 1 }, "-=0.5")
          .fromTo(q("[data-intro='cta']"), { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07 }, "-=0.55")
          .fromTo(q("[data-intro='plinth']"), { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, stagger: 0.09, duration: 0.9 }, 0.15);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const words = h1.split(/\s+/);
  const [main, ...side] = products;

  return (
    <section ref={ref} className="relative isolate overflow-hidden border-b">
      <div aria-hidden className="showroom-grid absolute inset-0 -z-20 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
      <ShowroomCanvas className="absolute inset-0 -z-10 size-full [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" />

      <div className="container-page grid items-center gap-8 py-10 sm:py-14 lg:min-h-[min(84vh,780px)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12 lg:py-16">
        <div className="space-y-6">
          <p data-intro="eyebrow" className="eyebrow flex items-center gap-3">
            <span aria-hidden className="h-px w-8 [background:var(--metal)]" />
            {eyebrow}
          </p>
          <h1 className="max-w-2xl text-[2rem] font-semibold leading-[1.1] sm:text-[2.75rem] lg:text-[2.55rem] xl:text-[2.9rem]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <span data-intro="word" className="inline-block">
                  {w}
                  {i < words.length - 1 ? " " : ""}
                </span>
              </span>
            ))}
          </h1>
          <p data-intro="lead" className="max-w-lg text-[15px] leading-7 text-muted-foreground sm:text-[17px]">{lead}</p>
          <div className="flex flex-wrap gap-3">
            <Link data-intro="cta" href={primary.href} className="group inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-bold text-primary-foreground shadow-[0_0_0_1px_rgb(34_211_238/0.4),0_12px_32px_-12px_rgb(34_211_238/0.6)] transition hover:bg-primary/90">
              {primary.label}
              <Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
            </Link>
            <Link data-intro="cta" href={secondary.href} className="glass inline-flex h-12 items-center gap-2 rounded-lg px-5 text-[15px] font-semibold text-foreground transition hover:border-brand-strong/50">
              <BadgePercent className="size-4 text-promo" aria-hidden />
              {secondary.label}
            </Link>
          </div>
          {stats.length ? (
            <dl data-intro="cta" className="flex flex-wrap gap-x-8 gap-y-3 border-t pt-5">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display price text-xl font-semibold text-foreground">{s.value}</dd>
                  <dd aria-hidden className="text-xs text-muted-foreground">{s.label}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {notes ? <p data-intro="cta" className="text-xs text-muted-foreground">{notes}</p> : null}
        </div>

        {banner ? (
          <BannerHref href={banner.href} label={banner.title} className="metal-edge group relative block overflow-hidden rounded-xl">
            <span data-intro="plinth" className="stage relative block aspect-[16/11]">
              <StoreImage imageKey={banner.imageKey} alt={banner.title} fill priority sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
            </span>
            <span className="glass absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-lg p-3 sm:inset-x-4 sm:bottom-4 sm:p-4">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{banner.title}</span>
                {banner.subtitle ? <span className="block truncate text-sm text-muted-foreground">{banner.subtitle}</span> : null}
              </span>
              <span className="shrink-0 rounded-md bg-primary px-3 py-2 text-sm font-bold text-primary-foreground">{banner.cta}</span>
            </span>
          </BannerHref>
        ) : main ? (
          <ul className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-2 lg:gap-4">
            {[main, ...side].slice(0, 3).map((p, i) => (
              <li key={p.id} data-intro="plinth" className={cn(i === 0 && "lg:row-span-2")}>
                <Link href={`/produit/${p.slug}`} className="metal-edge group relative flex h-full flex-col overflow-hidden rounded-xl bg-card/70 p-2 backdrop-blur-sm transition hover:bg-card sm:p-2.5">
                  <span className={cn("stage relative block aspect-square overflow-hidden rounded-lg", i === 0 && "lg:aspect-auto lg:min-h-[340px] lg:flex-1", i > 0 && "lg:aspect-[4/3]")}>
                    <StoreImage
                      imageKey={p.images[0]?.key}
                      alt={p.images[0]?.alt ?? localName(locale, p)}
                      fill
                      priority
                      sizes={i === 0 ? "(min-width: 1024px) 420px, 32vw" : "(min-width: 1024px) 280px, 32vw"}
                      className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04] sm:p-5"
                    />
                    {i === 0 ? <span aria-hidden className="absolute inset-x-[15%] bottom-2 h-6 rounded-[50%] bg-[radial-gradient(closest-side,rgb(34_211_238/0.35),transparent)] blur-md" /> : null}
                  </span>
                  <span className="flex items-end justify-between gap-2 px-1 pb-0.5 pt-2.5">
                    <span className="min-w-0">
                      <span className="line-clamp-1 text-[13px] font-medium max-sm:hidden">{localName(locale, p)}</span>
                      <Price price={p.price} compareAtPrice={p.compareAtPrice} size={i === 0 ? "md" : "sm"} className="max-sm:[&_s]:hidden" />
                    </span>
                    {i === 0 ? <Arrow className="mb-1 size-5 shrink-0 text-brand-strong max-sm:hidden" aria-hidden /> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
