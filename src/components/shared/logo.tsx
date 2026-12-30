"use client";

import { Link, useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** The Palas mark: a "P" drawn as one stroke on a brand-blue tile (same mark as /icon.svg). */
export function LogoMark({ className, tone = "default" }: { className?: string; tone?: "default" | "inverse" }) {
  const inverse = tone === "inverse";
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-9", className)}>
      <rect width="64" height="64" rx="12" fill={inverse ? "#ffffff" : "var(--logo-tile)"} />
      <path d="M23 47V17h11a10 10 0 0 1 0 20H23" fill="none" stroke={inverse ? "var(--logo-tile)" : "var(--logo-mark)"} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Wordmark: mark + "Palas Electro", with the tagline under it from sm up. */
export function Logo({ className, href = "/", tone = "default" }: { className?: string; href?: string; tone?: "default" | "inverse" }) {
  const { t } = useI18n();
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 rounded-md", className)} aria-label={t.brand.homeLabel}>
      <LogoMark tone={tone} className="size-9 sm:size-10" />
      <span className="flex flex-col leading-none">
        <span dir="ltr" className={cn("text-[19px] font-bold tracking-[-0.02em] sm:text-xl", tone === "inverse" ? "text-white" : "text-foreground")}>
          Palas <span className={tone === "inverse" ? "text-white" : "text-brand-strong"}>Electro</span>
        </span>
        <span className={cn("mt-1 text-[11px] font-medium tracking-normal max-sm:hidden", tone === "inverse" ? "text-white/70" : "text-muted-foreground")}>{t.brand.tagline}</span>
      </span>
    </Link>
  );
}
