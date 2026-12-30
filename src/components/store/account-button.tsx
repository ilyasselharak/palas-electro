"use client";

import { LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import NextLink from "next/link";
import { Link, useI18n } from "@/i18n/client";
import { headerAction, headerLabel } from "@/components/store/header-actions";

export function AccountButton() {
  const { t } = useI18n();
  const { data } = useSession();
  const router = useRouter();
  const user = data?.user;

  if (!user) {
    return (
      <Link href="/connexion" className={`${headerAction} max-sm:hidden`} aria-label={t.header.signIn}>
        <User className="size-5.5" strokeWidth={1.8} aria-hidden />
        <span className={headerLabel} aria-hidden>{t.header.account}</span>
      </Link>
    );
  }
  const isStaff = user.role === "ADMIN" || user.role === "STAFF";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`${headerAction} max-sm:hidden`} aria-label={t.header.account}>
        <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold uppercase text-primary-foreground">
          {user.name?.[0] ?? "?"}
        </span>
        <span className={headerLabel} aria-hidden>{t.header.account}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isStaff ? (
          <DropdownMenuItem asChild>
            <NextLink href="/admin"><LayoutDashboard /> {t.header.admin}</NextLink>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild>
          <Link href="/compte"><Package /> {t.header.myOrders}</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={async () => {
            await signOut();
            router.refresh();
          }}
        >
          <LogOut /> {t.header.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
