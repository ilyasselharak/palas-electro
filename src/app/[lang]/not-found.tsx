import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { Link } from "@/i18n/client";
import { getDictionary } from "@/i18n/server";

export default async function NotFound() {
  const t = await getDictionary();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface p-6 text-center">
      <Logo />
      <p className="price text-6xl font-bold text-brand-strong">404</p>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{t.notFound.title}</h1>
        <p className="text-muted-foreground">{t.notFound.text}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild className="h-11 rounded-lg px-5"><Link href="/">{t.common.backHome}</Link></Button>
        <Button asChild variant="outline" className="h-11 rounded-lg bg-background px-5"><Link href="/recherche"><Search /> {t.notFound.search}</Link></Button>
      </div>
    </div>
  );
}
