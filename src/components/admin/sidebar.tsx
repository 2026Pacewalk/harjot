"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type NavGroup = { title: string; items: { href: string; label: string; badge?: number }[] };

export function AdminSidebar({ groups, user, logoutAction }: { groups: NavGroup[]; user: { name: string; role: string }; logoutAction: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  // Close the drawer after navigation (state adjusted during render, not in an effect).
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  const nav = (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((g) => (
        <div key={g.title} className="mb-5">
          <p className="px-3 pb-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/35">{g.title}</p>
          <ul>
            {g.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center justify-between px-3 text-[0.84rem] transition-colors",
                    isActive(item.href) ? "bg-white/10 text-ivory" : "text-white/65 hover:bg-white/5 hover:text-ivory",
                  )}
                >
                  {item.label}
                  {item.badge ? <span className="bg-bronze px-1.5 text-[0.65rem] font-semibold text-white tabular-nums">{item.badge}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-4">
      <p className="truncate text-sm text-ivory">{user.name}</p>
      <p className="text-[0.7rem] text-white/45">{user.role.replace("_", " ")}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Link href="/" target="_blank" className="text-xs text-white/60 underline underline-offset-4 hover:text-ivory">
          View website ↗
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="text-xs text-white/60 hover:text-ivory">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink px-4 text-ivory lg:hidden">
        <Link href="/admin" className="text-[0.7rem] font-bold tracking-[0.2em]">
          P1313 × HSB · ADMIN
        </Link>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-drawer" className="min-h-10 px-2 text-xs font-semibold uppercase tracking-[0.14em]">
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div id="admin-drawer" hidden={!open} className="fixed inset-0 top-14 z-30 flex flex-col bg-ink lg:hidden">
        {nav}
        {footer}
      </div>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-ink lg:flex">
        <Link href="/admin" className="block border-b border-white/10 px-6 py-5 text-ivory">
          <span className="block text-[0.66rem] font-bold tracking-[0.2em]">PROPERTY1313 × HSB</span>
          <span className="mt-1 block text-[0.66rem] tracking-[0.18em] text-bronze-soft">COLLABORATION ADMIN</span>
        </Link>
        {nav}
        {footer}
      </aside>
    </>
  );
}
