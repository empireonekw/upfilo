"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { nav } from "@/lib/site";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const close = () => setOpen(false);
  const { data } = authClient.useSession();
  const account = data ? { href: "/account", label: "Account" } : { href: "/login", label: "Log in" };
  return (
    <header className="sticky top-0 z-40 print:hidden bg-ground/90 backdrop-blur-md" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap flex h-[80px] items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" onClick={close} className="justify-self-start rounded-xl"><Logo /></Link>
        <nav aria-label="Main" className="hidden rounded-2xl bg-white/55 p-1 shadow-[inset_0_0_0_1px_rgb(255_255_255/.9),0_6px_18px_-12px_rgb(13_15_14/.3)] md:flex">
          {nav.map((n) => {
            const here = path.startsWith(n.href);
            return <Link key={n.href} href={n.href} aria-current={here ? "page" : undefined} className={`rounded-xl px-4.5 py-2.5 text-base transition-colors ${here ? "bg-white shadow-sm" : "text-muted hover:text-ink"}`}>{n.label}</Link>;
          })}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <Link href={account.href} className="rounded-xl px-3.5 py-2.5 text-base hover:bg-white/70 max-md:hidden">{account.label}</Link>
          <Link href="/start" onClick={close} className="btn min-h-11 px-4 py-2.5 text-base">Start a business<Icon name="arrow" className="size-4 max-sm:hidden" /></Link>
          <button type="button" className="tile size-11 md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="wrap pb-4 md:hidden">
        <div className="card p-2">
          {[...nav, { href: "/contact", label: "Contact" }, account].map((n) => <Link key={n.href} href={n.href} onClick={close} className="block rounded-2xl px-4 py-3 text-xl hover:bg-ground">{n.label}</Link>)}
        </div>
      </nav>
    </header>
  );
}
