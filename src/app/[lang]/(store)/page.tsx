import { ArrowLeft, ArrowRight, BookOpen, Package, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { StoreImage } from "@/components/shared/store-image";
import { ProductRail } from "@/components/store/product-card";
import { TrustBar } from "@/components/store/footer";
import { WhatsAppIcon } from "@/components/store/whatsapp-button";
import { HomeHero } from "@/components/store/home-hero";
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

/** Home section: title (h2) with an optional intro and a "see all" link, then its content. */
function Section({ title, intro, href, linkLabel, children, locale, id, className }: { title: string; intro?: string | null; href?: string; linkLabel?: string; children: React.ReactNode; locale: Locale; id?: string; className?: string }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <section className={cn("py-8 sm:py-12", className)} aria-labelledby={id}>
      <div className="container-page">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
          <div className="min-w-0 space-y-1.5">
            <h2 id={id} className="text-xl font-bold leading-tight sm:text-2xl">{title}</h2>
            {intro ? <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p> : null}
          </div>
          {href && linkLabel ? (
            <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md px-1 text-sm font-semibold text-brand-strong">
              <span className="underline-offset-4 group-hover:underline">{linkLabel}</span>
              <Arrow className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
        {children}
      </div>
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
  const notes = [settings.freeShippingThreshold > 0 ? fmt(t.home.heroNoteFree, { amount: formatPrice(settings.freeShippingThreshold, locale) }) : null, settings.codEnabled ? t.home.heroNoteCod : null].filter(
    (n): n is string => Boolean(n),
  );
  // H1 editable per language in Admin → SEO (homeH1 / homeH1Ar); otherwise the brand line.
  const h1 = (ar ? seo.homeH1Ar : seo.homeH1) || t.home.heroTitle;
  const seoText = ar ? seo.homeSeoTextAr : seo.homeSeoText;
  const seoParagraphs = seoText ? seoText.split(/\n{2,}/) : [t.home.seoText1, t.home.seoText2];
  const topBrands = ranking.slice(0, 16);
  const logos = new Map(brands.map((b) => [b.slug, b.logoKey]));
  const render: Record<HomeSectionKey, () => React.ReactNode> = {
    hero: () => (
      <div key="hero">
        <HomeHero
          locale={locale}
          eyebrow={t.home.heroEyebrow}
          h1={h1}
          lead={t.home.heroLead}
          primary={{ label: t.home.heroCta, href: "/recherche" }}
          secondary={{ label: t.home.heroPromo, href: "/promotions" }}
          notes={notes}
          products={heroProducts}
          viewProduct={t.home.viewProduct}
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
        <div className="border-b">
          <div className="container-page py-5 sm:py-6">
            <TrustBar freeShippingThreshold={settings.freeShippingThreshold} codEnabled={settings.codEnabled} />
          </div>
        </div>
      </div>
    ),

    categories: () =>
      categories.length ? (
        <Section key="categories" id="home-categories" title={t.home.popularCategories} href="/recherche" linkLabel={t.header.allProducts} locale={locale}>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-[repeat(auto-fit,minmax(128px,1fr))]">
            {categories.map((c) => {
              const cover = covers[c.id];
              const name = localName(locale, c);
              return (
                <li key={c.id}>
                  <Link href={`/categorie/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/50">
                    <span className="stage relative flex aspect-square items-center justify-center">
                      {cover ? (
                        <StoreImage imageKey={cover.key} alt={cover.alt || name} fill sizes="(min-width: 1024px) 200px, (min-width: 640px) 24vw, 31vw" className="object-contain p-3 sm:p-5" />
                      ) : (
                        <CategoryIcon name={c.icon} className="size-9 text-muted-foreground" />
                      )}
                    </span>
                    <span className="flex flex-1 flex-col justify-center border-t px-2 py-2.5 text-center sm:px-3 sm:py-3">
                      <span className="text-[13px] font-semibold leading-tight group-hover:text-brand-strong sm:text-sm">{name}</span>
                      <span className="price mt-1 block text-[11px] text-muted-foreground sm:text-xs">{plural(locale, c._count.products, t.home.categoryCount)}</span>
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
                  <BannerLink href={b.href} className="group grid h-full grid-cols-[minmax(0,1fr)_42%] overflow-hidden rounded-lg border bg-surface transition-colors hover:border-foreground/25">
                    <span className="flex flex-col justify-center gap-2 p-5 sm:p-6">
                      <span className="text-lg font-bold leading-tight sm:text-xl">{title}</span>
                      {subtitle ? <span className="text-sm leading-6 text-muted-foreground">{subtitle}</span> : null}
                      {cta ? <span className="mt-1 text-sm font-semibold text-brand-strong underline-offset-4 group-hover:underline">{cta}</span> : null}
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
        <Section key="bestSellers" id="home-best" title={t.home.bestTitle} href="/recherche?tri=meilleures-ventes" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.bestSellers} />
        </Section>
      ) : null,

    deals: () =>
      collections.deals.length ? (
        <Section key="deals" id="home-deals" title={t.home.dealsTitle} href="/promotions" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.deals} />
        </Section>
      ) : null,

    newArrivals: () =>
      collections.newest.length ? (
        <Section key="newArrivals" id="home-new" title={t.home.newTitle} href="/recherche?tri=nouveautes" linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={collections.newest} />
        </Section>
      ) : null,

    featured: () =>
      collections.featured.length ? (
        <Section key="featured" id="home-featured" title={t.home.featuredTitle} locale={locale}>
          <ProductRail products={collections.featured} />
        </Section>
      ) : null,

    kitchen: () =>
      kitchen.products.length ? (
        <Section key="kitchen" id="home-kitchen" title={t.home.kitchenTitle} intro={t.home.kitchenText} href={kitchen.href ?? undefined} linkLabel={t.common.seeAll} locale={locale}>
          <ProductRail products={kitchen.products} />
        </Section>
      ) : null,

    collections: () =>
      liveCollections.length ? (
        <div key="collections">
          {liveCollections.map((c) => (
            <Section key={c.id} id={`col-${c.id}`} title={(ar && c.titleAr) || c.title || t.home.collectionsFallback} intro={ar ? c.descriptionAr : c.description} locale={locale}>
              <ProductRail products={c.products} />
            </Section>
          ))}
        </div>
      ) : null,

    brands: () =>
      topBrands.length ? (
        <Section key="brands" id="home-brands" title={t.home.brandsTitle} locale={locale} className="border-t bg-surface">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8">
            {topBrands.map((b) => {
              const logo = logos.get(b.slug);
              return (
                <li key={b.id}>
                  <Link href={`/marque/${b.slug}`} className="flex h-16 flex-col items-center justify-center gap-0.5 rounded-lg border bg-card px-3 transition-colors hover:border-primary/50 sm:h-[72px]">
                    {logo ? (
                      <span className="relative h-7 w-full"><StoreImage imageKey={logo} alt={b.name} fill sizes="140px" className="object-contain" /></span>
                    ) : (
                      <span className="w-full truncate text-center text-sm font-semibold capitalize text-foreground/85">{b.name}</span>
                    )}
                    <span className="price text-[11px] text-muted-foreground">{plural(locale, b.count, t.home.categoryCount)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {ranking.length > topBrands.length ? (
            <details className="group mt-5">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-md px-1 text-sm font-semibold text-brand-strong underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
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
        <Section key="guides" id="home-guides" title={t.home.guidesTitle} intro={t.home.guidesText} locale={locale}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((c) => {
              const cover = covers[c.id];
              const name = localName(locale, c);
              return (
                <li key={c.id}>
                  <Link href={`/categorie/${c.slug}#guide-achat`} className="group flex h-full items-center gap-4 rounded-lg border bg-card p-3 transition-colors hover:border-primary/50 sm:p-4">
                    <span className="stage relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border">
                      {cover ? <StoreImage imageKey={cover.key} alt="" fill sizes="80px" className="object-contain p-2" /> : <CategoryIcon name={c.icon} className="size-8 text-muted-foreground" />}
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
      <section key="service" className="container-page py-8 sm:py-12" aria-labelledby="home-service">
        <div className="grid gap-5 rounded-xl border bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <h2 id="home-service" className="text-xl font-bold sm:text-2xl">{t.home.serviceTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">{t.home.serviceText}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {settings.whatsapp ? (
              <Button asChild size="lg" className="h-12 rounded-lg bg-success-strong px-5 text-[15px] font-semibold text-white hover:bg-success-strong/90">
                <a href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(t.home.whatsappGreeting)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="size-5" /> {t.home.whatsappCta}</a>
              </Button>
            ) : null}
            {settings.phone ? (
              <Button asChild size="lg" variant="outline" className="h-12 rounded-lg bg-background px-5 text-[15px]">
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone aria-hidden /> {t.home.serviceCall}</a>
              </Button>
            ) : null}
            <Button asChild size="lg" variant="outline" className="h-12 rounded-lg bg-background px-5 text-[15px]">
              <Link href="/suivi-commande"><Package aria-hidden /> {t.home.serviceTrack}</Link>
            </Button>
          </div>
        </div>
      </section>
    ),

    seo: () => (
      <section key="seo" className="container-page pb-12 pt-2">
        <div className="max-w-3xl border-t pt-8">
          <h2 className="mb-3 text-lg font-bold">{(ar ? seo.homeSeoHeadingAr : seo.homeSeoHeading) || t.home.seoTitle}</h2>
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
