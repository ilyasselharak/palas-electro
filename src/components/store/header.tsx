import { Package, Phone } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SearchBox } from "@/components/store/search-box";
import { CartButton, CartSheet } from "@/components/store/cart-sheet";
import { MobileMenu } from "@/components/store/mobile-menu";
import { AccountButton } from "@/components/store/account-button";
import { LanguageSwitch } from "@/components/store/language-switch";
import { WishlistLink } from "@/components/store/header-actions";
import { MegaMenu } from "@/components/store/mega-menu";
import { Link } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { fmt } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { formatPrice } from "@/lib/money";
import { getNavCategories } from "@/server/queries/catalog";
import { getSettings } from "@/server/queries/settings";
import { getCategoryCovers } from "@/server/queries/storefront";

/**
 * Store header: a thin utility bar (store promise from real settings, order tracking, phone, language),
 * the main bar (logo, the search as the widest element, account / favourites / cart), then the
 * category bar with the mega menu on desktop. Phones get menu · logo · cart and a full-width search.
 */
export async function Header() {
  const [categories, covers, settings, locale] = await Promise.all([getNavCategories(), getCategoryCovers(), getSettings(), getLocale()]);
  const t = await getDictionary(locale);
  // The announcement is written in French in Settings; Arabic shows the equivalent store promise, built from real settings.
  const promise = [settings.freeShippingThreshold > 0 ? fmt(t.home.heroNoteFree, { amount: formatPrice(settings.freeShippingThreshold, locale) }) : null, settings.codEnabled ? t.trust.codTitle : null]
    .filter(Boolean)
    .join(" · ");
  const announcement = locale === "fr" ? settings.announcement || promise : promise;
  const nav = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    icon: c.icon,
    label: localName(locale, c),
    count: c._count.products,
    cover: covers[c.id] ?? null,
    children: c.children.map((s) => ({ id: s.id, slug: s.slug, label: localName(locale, s) })),
  }));

  return (
    <>
      <div className="border-b bg-surface text-foreground">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-xs">
          <p className="truncate font-medium text-foreground/80">{announcement}</p>
          <div className="flex shrink-0 items-center gap-5 text-foreground/75">
            <Link href="/suivi-commande" className="hidden items-center gap-1.5 hover:text-foreground md:flex">
              <Package className="size-3.5" aria-hidden /> {t.header.trackOrder}
            </Link>
            {settings.phone ? (
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hidden items-center gap-1.5 hover:text-foreground sm:flex" dir="ltr">
                <Phone className="size-3.5" aria-hidden /> {settings.phone}
              </a>
            ) : null}
            <LanguageSwitch className="hover:text-foreground" />
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container-page flex h-16 items-center gap-2 lg:h-[76px] lg:gap-8">
          <MobileMenu categories={nav} phone={settings.phone} />
          <Logo className="shrink-0" />
          <SearchBox id="site-search" className="hidden max-w-2xl flex-1 md:block lg:mx-auto" />
          <div className="ms-auto flex items-center gap-0.5 md:ms-0 lg:gap-2">
            <AccountButton />
            <WishlistLink />
            <CartButton />
          </div>
        </div>
        <div className="container-page pb-3 md:hidden">
          <SearchBox id="site-search-mobile" />
        </div>
        <MegaMenu categories={nav} t={t} locale={locale} />
      </header>
      <CartSheet freeShippingThreshold={settings.freeShippingThreshold} whatsapp={settings.whatsapp} />
    </>
  );
}
