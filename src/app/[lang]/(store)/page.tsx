import { ArrowLeft, ArrowRight, BookOpen, Package, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { StoreImage } from "@/components/shared/store-image";
import { ProductRail } from "@/components/store/product-card";
import { TrustBar } from "@/components/store/footer";
import { WhatsAppIcon } from "@/components/store/whatsapp-button";
import { HeroStage } from "@/components/store/motion/hero-stage";
import { Reveal } from "@/components/store/motion/reveal";
import { Link } from "@/i18n/client";
import { localName, type Locale } from "@/i18n/config";
import { fmt, plural } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { getActiveBrands, getHomeCollections, getNavCategories, listProducts, type NavCategory, type ProductCardData } from "@/server/queries/catalog";
import { getBrandRanking, getCategoryCovers, getStorefront } from "@/server/queries/storefront";
import { getSettings } from "@/server/queries/settings";
import { getSeoSettings } from "@/server/queries/seo";
import { formatPrice } from "@/lib/money";
import { keywordList } from "@/lib/seo";
import { localizedMetadata } from "@/lib/seo-server";
import { imageUrl } from "@/lib/images";
import { isLive, resolveSections, type HomeSectionKey } from "@/lib/storefront";
import { cn } from "@/lib/utils";

export const revalidate = 600;

export async function generateMetadata() {
  const [seo, locale] = await Promise.all([getSeoSettings(), getLocale()]);
  const t = await getDictionary(locale);
  const ogKey = seo.homeOgImageKey || seo.ogImageKey;
  // Homepage SEO is edited in Admin → SEO → Page d'accueil (French and Arabic); empty = built-in text.
  const ar = locale === "ar";
  const pick = (fr: string, arValue: string) => (ar ? arValue : fr);
  return localizedMetadata({
    title: pick(seo.homeTitle || seo.defaultTitle, seo.homeTitleAr || seo.defaultTitleAr || `${t.brand.name} — ${t.home.heroBadge}`),
    absoluteTitle: true,
    description: pick(seo.homeDescription || seo.defaultDescription, seo.homeDescriptionAr || seo.defaultDescriptionAr || t.home.metaDescription),
    path: "/",
    keywords: ar ? keywordList(seo.homeKeywordsAr, seo.defaultKeywordsAr) : keywordList(seo.homeKeywords, seo.defaultKeywords),
    image: ogKey ? imageUrl(ogKey, 1200) : undefined,
    ogTitle: pick(seo.homeOgTitle || seo.ogTitle, seo.homeOgTitleAr || seo.ogTitleAr),
    ogDescription: pick(seo.homeOgDescription || seo.ogDescription, seo.homeOgDescriptionAr || seo.ogDescriptionAr),
    seo,
  });
}

/** Internal path or absolute URL from an admin banner. */
function BannerLink({ href, className, children, label }: { href: string; className?: string; children: React.ReactNode; label?: string }) {
  if (/^https?:/.test(href)) {
    return <a href={href} className={className} aria-label={label}>{children}</a>;
  }
  return <Link href={href.startsWith("/") ? href : `/${href}`} className={className} aria-label={label}>{children}</Link>;
}

/** Numbered editorial section ("01 — Offres du moment") with a scoped scroll reveal. */
function Section({ index, title, intro, href, linkLabel, children, locale, id }: { index?: string; title: string; intro?: string | null; href?: string; linkLabel?: string; children: React.ReactNode; locale: Locale; id?: string }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <section className="py-10 sm:py-14" aria-labelledby={id}>
      <Reveal className="container-page">
        <div data-reveal className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div className="min-w-0 space-y-2">
            {index ? <p className="eyebrow">{index} —</p> : null}
            <h2 id={id} className="text-[1.5rem] font-semibold leading-tight sm:text-[2rem]">{title}</h2>
            {intro ? <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p> : null}
          </div>
          {href && linkLabel ? (
            <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-brand-strong">
              <span className="underline-offset-4 group-hover:underline">{linkLabel}</span>
              <Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
            </Link>
          ) : null}
        </div>
        <div data-reveal>{children}</div>
      </Reveal>
    </section>
  );
}

/** Category slugs that belong in "Électroménager pour votre cuisine" (roots or sub-categories). */
const KITCHEN = /four|cuisson|cuisin|micro|hotte|plaque|vaisselle|cafe|mixeur|robot|blender|bouilloire|friteuse|refrig|frigo/;

/** Kitchen categories from the real catalogue, and up to 8 in-stock products from them. */
async function kitchenSelection(categories: NavCategory[]) {
  const ids = categories.flatMap((c) => (KITCHEN.test(c.slug) ? [c.id, ...c.children.map((ch) => ch.id)] : c.children.filter((ch) => KITCHEN.test(ch.slug)).map((ch) => ch.id)));
  if (!ids.length) return { products: [] as ProductCardData[], href: null as string | null };
  const listing = await listProducts({ categoryId: ids[0], includeChildCategories: ids.slice(1), inStock: true, sort: "pertinence" });
  const root = categories.find((c) => KITCHEN.test(c.slug) && /cuisin|cuisson/.test(c.slug));
  return { products: listing.items.slice(0, 8), href: root ? `/categorie/${root.slug}` : null };
}

export default async function HomePage() {
  const [collections, categories, covers, brands, ranking, storefront, settings, seo, locale] = await Promise.all([
    getHomeCollections(),
    getNavCategories(),
    getCategoryCovers(),
    getActiveBrands(),
    getBrandRanking(),
    getStorefront(),
    getSettings(),
    getSeoSettings(),
    getLocale(),
  ]);
  const t = await getDictionary(locale);
  const ar = locale === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const sectionsConfig = resolveSections(storefront.sections);
  const kitchenOn = sectionsConfig.some((s) => s.key === "kitchen" && s.visible);
  const kitchen = kitchenOn ? await kitchenSelection(categories) : { products: [], href: null };
  const guides = categories.filter((c) => c.hasGuide).slice(0, 6);
  const banners = storefront.banners.filter((b) => isLive(b));
  const heroBanner = banners.find((b) => b.placement === "hero" && b.imageKey) ?? null;
  const promos = banners.filter((b) => b.placement === "promo");
  const liveCollections = storefront.collections.filter((c) => isLive(c) && c.products.length);

  const pool = [...collections.featured, ...collections.deals, ...collections.newest, ...collections.bestSellers];
  // Three distinct in-stock products with photos for the hero stage.
  const heroProducts = [...new Map(pool.filter((p) => p.images.length && p.stock > 0).map((p) => [p.id, p])).values()].slice(0, 3);
  const notes = [settings.freeShippingThreshold > 0 ? fmt(t.home.heroNoteFree, { amount: formatPrice(settings.freeShippingThreshold, locale) }) : null, settings.codEnabled ? t.home.heroNoteCod : null]
    .filter(Boolean)
    .join(ar ? "، " : " · ");
  // H1 editable per language in Admin → SEO (homeH1 / homeH1Ar); otherwise the brand line.
  const h1 = (ar ? seo.homeH1Ar : seo.homeH1) || t.home.heroTitle;
  const seoText = ar ? seo.homeSeoTextAr : seo.homeSeoText;
  const seoParagraphs = seoText ? seoText.split(/\n{2,}/) : [t.home.seoText1, t.home.seoText2];
  const topBrands = ranking.slice(0, 16);
  const logos = new Map(brands.map((b) => [b.slug, b.logoKey]));
  // Real catalogue figures for the hero (never rounded up or invented).
  const productTotal = categories.reduce((n, c) => n + c._count.products, 0);
  const stats = [
    productTotal ? { value: String(productTotal), label: t.home.statProducts } : null,
    ranking.length ? { value: String(ranking.length), label: t.home.statBrands } : null,
    categories.length ? { value: String(categories.length), label: t.home.statCategories } : null,
  ].filter((s): s is { value: string; label: string } => Boolean(s));

  // Section numbers follow the order sections actually render in (Admin → Vitrine decides it).
  let counter = 0;
  const num = () => String(++counter).padStart(2, "0");

  const render: Record<HomeSectionKey, () => React.ReactNode> = {
    hero: () => (
      <HeroStage
        key="hero"
        eyebrow={t.home.heroEyebrow}
        h1={h1}
        lead={t.home.heroLead}
        primary={{ label: t.home.heroShop, href: "/recherche" }}
        secondary={{ label: t.home.heroPromo, href: "/promotions" }}
        notes={notes}
        stats={stats}
        products={heroProducts}
        banner={
          heroBanner?.imageKey
            ? {
                imageKey: heroBanner.imageKey,
                title: (ar && heroBanner.titleAr) || heroBanner.title,
                subtitle: ((ar && heroBanner.subtitleAr) || heroBanner.subtitle) ?? null,
                href: heroBanner.href,
                cta: (ar && heroBanner.ctaLabelAr) || heroBanner.ctaLabel || t.home.heroShop,
              }
            : null
        }
      />
    ),

    categories: () =>
      categories.length ? (
        <Section key="categories" index={num()} id="home-categories" title={t.home.popularCategories} locale={locale}>
          {/* Bento: three feature tiles, then standard tiles (2 columns on phones, 6 on desktop). */}
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {categories.map((c, i) => {
              const cover = covers[c.id];
              const feature = i < 3;
              return (
                <li key={c.id} className={cn(feature && "sm:col-span-2", i === 0 && "col-span-2")}>
                  <Link
                    href={`/categorie/${c.slug}`}
                    className={cn(
                      "group relative flex h-full overflow-hidden rounded-[10px] bg-card ring-1 ring-border transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:hover:translate-y-0",
                      feature ? "min-h-40 flex-row items-stretch sm:min-h-48" : "flex-col",
                    )}
                  >
                    <span className={cn("flex flex-col justify-between gap-3 p-3 sm:p-4", feature ? "w-1/2" : "order-2")}>
                      <span>
                        <span className={cn("block font-semibold leading-tight", feature ? "font-display text-base sm:text-lg" : "text-[13px] sm:text-sm")}>{localName(locale, c)}</span>
                        <span className="price mt-1 block text-[11px] text-muted-foreground sm:text-xs">{plural(locale, c._count.products, t.home.categoryCount)}</span>
                      </span>
                      {feature ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong">
                          {t.home.exploreCta}
                          <Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
                        </span>
                      ) : null}
                    </span>
                    <span className={cn("stage relative flex items-center justify-center overflow-hidden", feature ? "m-2 w-1/2 rounded-md" : "m-1.5 mb-0 aspect-square rounded-md")}>
                      {cover ? (
                        <StoreImage imageKey={cover.key} alt={cover.alt || localName(locale, c)} fill sizes={feature ? "(min-width: 1024px) 220px, 45vw" : "(min-width: 1024px) 180px, 45vw"} className="object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-4" />
                      ) : (
                        <CategoryIcon name={c.icon} className="size-9 text-slate-500" />
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null,

    promos: () =>
      promos.length ? (
        <section key="promos" className="container-page py-4 sm:py-6">
          <ul className={cn("grid gap-3 sm:gap-4", promos.length > 1 && "md:grid-cols-2", promos.length > 2 && "xl:grid-cols-3")}>
            {promos.slice(0, 3).map((b) => {
              const title = (ar && b.titleAr) || b.title;
              const subtitle = (ar && b.subtitleAr) || b.subtitle;
              const cta = (ar && b.ctaLabelAr) || b.ctaLabel;
              return (
                <li key={b.id}>
                  <BannerLink href={b.href} className="metal-edge group grid h-full grid-cols-[minmax(0,1fr)_42%] overflow-hidden rounded-[10px] bg-card">
                    <span className="flex flex-col justify-center gap-2 p-5 sm:p-6">
                      <span className="font-display text-lg font-semibold leading-tight sm:text-xl">{title}</span>
                      {subtitle ? <span className="text-sm leading-6 text-muted-foreground">{subtitle}</span> : null}
                      {cta ? <span className="mt-1 text-sm font-bold text-promo underline-offset-4 group-hover:underline">{cta}</span> : null}
                    </span>
                    <span className="stage relative min-h-36">
                      {b.imageKey ? <StoreImage imageKey={b.imageKey} alt="" fill sizes="(min-width: 768px) 260px, 42vw" className="object-cover" /> : null}
                    </span>
                  </BannerLink>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null,

    bestSellers: () =>
      collections.bestSellers.length ? (
        <Section key="bestSellers" index={num()} id="home-best" title={t.home.bestTitle} href="/recherche?tri=meilleures-ventes" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.bestSellers} />
        </Section>
      ) : null,

    deals: () =>
      collections.deals.length ? (
        <Section key="deals" index={num()} id="home-deals" title={t.home.dealsTitle} href="/promotions" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.deals} />
        </Section>
      ) : null,

    newArrivals: () =>
      collections.newest.length ? (
        <Section key="newArrivals" index={num()} id="home-new" title={t.home.newTitle} href="/recherche?tri=nouveautes" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.newest} />
        </Section>
      ) : null,

    featured: () =>
      collections.featured.length ? (
        <Section key="featured" index={num()} id="home-featured" title={t.home.featuredTitle} locale={locale}>
          <ProductRail products={collections.featured} />
        </Section>
      ) : null,

    kitchen: () =>
      kitchen.products.length ? (
        <Section key="kitchen" index={num()} id="home-kitchen" title={t.home.kitchenTitle} intro={t.home.kitchenText} href={kitchen.href ?? undefined} linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={kitchen.products} />
        </Section>
      ) : null,

    collections: () =>
      liveCollections.length ? (
        <div key="collections">
          {liveCollections.map((c) => (
            <Section key={c.id} index={num()} id={`col-${c.id}`} title={(ar && c.titleAr) || c.title || t.home.collectionsFallback} intro={ar ? c.descriptionAr : c.description} locale={locale}>
              <ProductRail products={c.products} />
            </Section>
          ))}
        </div>
      ) : null,

    brands: () =>
      topBrands.length ? (
        <Section key="brands" index={num()} id="home-brands" title={t.home.brandsTitle} locale={locale}>
          {/* Marquee: CSS only, pauses on hover/focus, reverses in RTL, static list under reduced motion. */}
          <div className="marquee relative -mx-4 overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:mx-0">
            <ul className="marquee-track flex w-max gap-3">
              {[...topBrands, ...topBrands].map((b, i) => {
                const logo = logos.get(b.slug);
                const clone = i >= topBrands.length;
                return (
                  <li key={`${b.id}-${i}`} aria-hidden={clone || undefined}>
                    <Link
                      href={`/marque/${b.slug}`}
                      tabIndex={clone ? -1 : undefined}
                      className="metal-edge flex h-20 w-40 flex-col items-center justify-center gap-1 rounded-[10px] bg-card px-4 transition-colors hover:bg-muted"
                    >
                      {logo ? (
                        <span className="relative h-8 w-full"><StoreImage imageKey={logo} alt={b.name} fill sizes="140px" className="object-contain brightness-0 invert" /></span>
                      ) : (
                        <span className="font-display text-metal truncate text-[15px] font-semibold capitalize">{b.name}</span>
                      )}
                      <span className="price text-[11px] text-muted-foreground">{plural(locale, b.count, t.home.categoryCount)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          {ranking.length > topBrands.length ? (
            <details className="group mt-5">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-lg px-1 text-sm font-semibold text-brand-strong underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                {fmt(t.home.brandsMore, { count: ranking.length })}
              </summary>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {ranking.map((b) => (
                  <li key={b.id}><Link href={`/marque/${b.slug}`} className="capitalize text-muted-foreground hover:text-foreground hover:underline">{b.name}</Link></li>
                ))}
              </ul>
            </details>
          ) : null}
        </Section>
      ) : null,

    guides: () =>
      guides.length ? (
        <Section key="guides" index={num()} id="home-guides" title={t.home.guidesTitle} intro={t.home.guidesText} locale={locale}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((c) => {
              const cover = covers[c.id];
              const name = localName(locale, c);
              return (
                <li key={c.id}>
                  <Link href={`/categorie/${c.slug}#guide-achat`} className="group flex h-full items-center gap-4 rounded-[10px] bg-card p-3 ring-1 ring-border transition-shadow hover:shadow-lift sm:p-4">
                    <span className="stage relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md">
                      {cover ? <StoreImage imageKey={cover.key} alt="" fill sizes="80px" className="object-contain p-2" /> : <CategoryIcon name={c.icon} className="size-8 text-slate-500" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-snug">{fmt(t.home.guideFor, { name })}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong underline-offset-4 group-hover:underline">
                        <BookOpen className="size-4" aria-hidden /> {t.home.guideCta}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null,

    service: () => (
      <section key="service" className="container-page py-10 sm:py-14">
        <Reveal className="glass metal-edge overflow-hidden rounded-xl">
          <div data-reveal className="border-b p-5 sm:p-7"><TrustBar freeShippingThreshold={settings.freeShippingThreshold} codEnabled={settings.codEnabled} /></div>
          <div data-reveal className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">{t.home.serviceTitle}</h2>
              <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">{t.home.serviceText}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild size="lg" className="h-12 rounded-lg bg-success-strong px-5 text-base font-semibold text-white hover:bg-success-strong/90">
                <a href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(t.home.whatsappGreeting)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="size-5" /> {t.home.whatsappCta}</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-lg px-5 text-base">
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone aria-hidden /> {t.home.serviceCall}</a>
              </Button>
              <Button asChild size="lg" variant="ghost" className="h-12 rounded-lg px-4 text-base">
                <Link href="/suivi-commande"><Package aria-hidden /> {t.home.serviceTrack}</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    ),

    seo: () => (
      <section key="seo" className="container-page pb-10 pt-4">
        <div className="max-w-3xl border-t pt-8">
          <h2 className="mb-3 text-lg font-semibold">{(ar ? seo.homeSeoHeadingAr : seo.homeSeoHeading) || t.home.seoTitle}</h2>
          <div className="prose-store text-muted-foreground">
            {seoParagraphs.map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
          </div>
          <nav aria-label={t.header.categories} className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {categories.map((c) => (
              <Link key={c.id} href={`/categorie/${c.slug}`} className="font-medium text-brand-strong underline-offset-4 hover:underline">{localName(locale, c)}</Link>
            ))}
          </nav>
        </div>
      </section>
    ),
  };

  // The hero carries the page's only <h1>: if an admin hides it, keep the heading for SEO and screen readers.
  const heroHidden = !sectionsConfig.find((s) => s.key === "hero")?.visible;
  return (
    <>
      {heroHidden ? <h1 className="sr-only">{h1}</h1> : null}
      {sectionsConfig.filter((s) => s.visible).map((s) => render[s.key]())}
    </>
  );
}
