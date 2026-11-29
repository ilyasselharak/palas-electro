import { Logo } from "@/components/shared/logo";
import { getDictionary } from "@/i18n/server";

export default async function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  const t = await getDictionary();
  return (
    <div className="theme-2030 grid min-h-dvh lg:grid-cols-2">
      <div className="showroom-grid relative hidden overflow-hidden border-e bg-ink text-ink-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo className="relative w-fit" />
        <div className="relative space-y-3">
          <p className="eyebrow">{t.home.heroEyebrow}</p>
          <p className="font-display max-w-md text-4xl font-semibold leading-[1.1] tracking-[-0.02em]">{t.auth.asideTitle}</p>
          <p className="text-ink-foreground/70">{[t.trust.deliveryTitle, t.trust.warrantyTitle, t.trust.supportTitle].join(t.meta.languageName === "Français" ? ", " : "، ")}</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-6">
        <div className="mb-8 lg:hidden"><Logo /></div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
