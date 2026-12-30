"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Clock, Loader2, Search, TrendingUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useI18n } from "@/i18n/client";
import { localizePath } from "@/i18n/config";
import { fmt } from "@/i18n/fmt";

type Suggestion = { id: string; name: string; href: string; brand: string | null; price: string; image: string | null };

const RECENT_KEY = "pe_recent_searches";
const RECENT_MAX = 6;

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function writeRecent(list: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
  } catch {
    // Private mode or blocked storage: recent searches are a convenience only.
  }
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function SearchBox({ className, autoFocus, onNavigate, id }: { className?: string; autoFocus?: boolean; onNavigate?: () => void; id?: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapper = useRef<HTMLDivElement>(null);
  const debounced = useDebounced(q.trim(), 200);
  const [recent, setRecent] = useState<string[]>([]);
  const popular = t.header.popularSearchTerms.split("|");

  const { data, isFetching } = useQuery({
    queryKey: ["search", locale, debounced],
    enabled: debounced.length >= 2,
    queryFn: async ({ signal }) => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(debounced)}&lang=${locale}`, { signal });
      return ((await res.json()) as { items: Suggestion[] }).items;
    },
  });
  const items = debounced.length >= 2 ? (data ?? []) : [];
  // Empty field: recent + popular searches. A finished search with no product: say so and suggest others.
  const showIdle = q.trim().length === 0;
  const showEmpty = debounced.length >= 2 && debounced === q.trim() && !isFetching && data !== undefined && items.length === 0;

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function remember(term: string) {
    const next = [term, ...readRecent().filter((r) => r.toLowerCase() !== term.toLowerCase())];
    writeRecent(next);
    setRecent(next.slice(0, RECENT_MAX));
  }

  function searchFor(term: string) {
    remember(term);
    go(`/recherche?q=${encodeURIComponent(term)}`);
  }

  function go(href: string) {
    setOpen(false);
    onNavigate?.();
    router.push(localizePath(locale, href));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (active >= 0 && items[active]) return go(items[active].href);
    if (q.trim()) searchFor(q.trim());
  }

  return (
    <div ref={wrapper} className={cn("relative", className)}>
      <form role="search" onSubmit={onSubmit} className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id={id}
          type="search"
          name="q"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={t.header.searchPlaceholder}
          aria-label={t.header.searchLabel}
          role="combobox"
          aria-expanded={open && (items.length > 0 || showIdle || showEmpty)}
          aria-controls={listId}
          aria-autocomplete="list"
          onFocus={() => {
            setRecent(readRecent());
            setOpen(true);
          }}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(items.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          className="h-11 w-full rounded-lg border border-input bg-background ps-11 pe-24 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/90 focus:border-primary focus:ring-3 focus:ring-primary/15 focus-visible:outline-none lg:h-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {isFetching ? (
          <Loader2 className="absolute end-16 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        ) : q ? (
          <button type="button" onClick={() => setQ("")} className="absolute end-14 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted" aria-label={t.header.clearSearch}>
            <X className="size-4" />
          </button>
        ) : null}
        <button type="submit" className="absolute end-1 top-1/2 flex h-9 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-brand-hover lg:end-1.5 lg:w-12" aria-label={t.header.searchLabel}>
          <Search className="size-4.5" aria-hidden />
        </button>
      </form>
      {open && items.length > 0 ? (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border bg-popover p-1.5 shadow-lift">
          {items.map((it, i) => (
            <li key={it.id} role="option" aria-selected={i === active}>
              <Link
                href={it.href}
                onClick={() => {
                  remember(q.trim());
                  setOpen(false);
                  onNavigate?.();
                }}
                className={cn("flex items-center gap-3 rounded-md p-2 hover:bg-muted", i === active && "bg-muted")}
              >
                <span className="size-11 shrink-0 overflow-hidden rounded-md border stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {it.image ? <img src={it.image} alt="" className="size-full object-contain p-0.5" loading="lazy" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-medium">{it.name}</span>
                  {it.brand ? <span className="text-xs text-muted-foreground">{it.brand}</span> : null}
                </span>
                <span className="price text-sm font-bold">{it.price}</span>
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => searchFor(q.trim())} className="w-full rounded-md p-2.5 text-center text-sm font-semibold text-brand-strong hover:bg-muted">
              {fmt(t.header.seeAllResults, { q: q.trim() })}
            </button>
          </li>
        </ul>
      ) : null}
      {open && (showIdle || showEmpty) ? (
        <div id={listId} className="absolute inset-x-0 top-full z-50 mt-1.5 space-y-4 rounded-lg border bg-popover p-4 shadow-lift">
          {showEmpty ? (
            <div>
              <p className="text-sm font-semibold">{fmt(t.header.noResults, { q: debounced })}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{t.header.noResultsHint}</p>
            </div>
          ) : null}
          {showIdle && recent.length ? (
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{t.header.recentSearches}</p>
                <button
                  type="button"
                  onClick={() => {
                    writeRecent([]);
                    setRecent([]);
                  }}
                  className="min-h-8 rounded-md px-2 text-xs font-medium text-brand-strong hover:bg-muted"
                >
                  {t.header.clearRecent}
                </button>
              </div>
              <ul className="flex flex-wrap gap-2">
                {recent.map((r) => (
                  <li key={r}>
                    <button type="button" onClick={() => searchFor(r)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md border bg-card px-3 text-sm hover:border-foreground/30 hover:bg-muted">
                      <Clock className="size-3.5 text-muted-foreground" aria-hidden /> {r}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">{t.header.popularSearches}</p>
            <ul className="flex flex-wrap gap-2">
              {popular.map((term) => (
                <li key={term}>
                  <button type="button" onClick={() => searchFor(term)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-transparent bg-accent px-3 text-sm font-medium text-accent-foreground hover:border-primary/30">
                    <TrendingUp className="size-3.5" aria-hidden /> {term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
