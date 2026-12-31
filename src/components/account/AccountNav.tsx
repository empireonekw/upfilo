"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon, type IconName } from "../Icon";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/account", label: "Overview", icon: "bell" },
  { href: "/account/orders", label: "Orders", icon: "file" },
  { href: "/account/documents", label: "Documents", icon: "id" },
  { href: "/account/mail", label: "Mailbox", icon: "mail" },
  { href: "/account/compliance", label: "Deadlines", icon: "repeat" },
  { href: "/account/services", label: "Services", icon: "plus" },
  { href: "/account/templates", label: "Templates", icon: "file" },
  { href: "/account/billing", label: "Billing", icon: "check" },
  { href: "/account/settings", label: "Settings", icon: "person" },
];

export function AccountNav({ unread, staff }: { unread: number; staff: boolean }) {
  const path = usePathname();
  const here = useRef<HTMLAnchorElement>(null);
  // On a phone the menu scrolls sideways, so bring the current page into view.
  useEffect(() => {
    const link = here.current, box = link?.closest("nav");
    if (link && box) box.scrollLeft = link.offsetLeft - 24;
  }, [path]);
  return (
    <nav aria-label="Account" className="slim-scroll relative flex gap-1 overflow-x-auto max-lg:-mx-4 max-lg:px-4 max-lg:pb-2 lg:sticky lg:top-24 lg:flex-col lg:self-start print:hidden">
      {[...links, ...(staff ? [{ href: "/admin", label: "Staff area", icon: "search" as const }] : [])].map((l) => {
        const on = l.href === "/account" ? path === l.href || path.startsWith("/account/companies") : path.startsWith(l.href);
        return (
          <Link key={l.href} ref={on ? here : undefined} href={l.href} aria-current={on ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 transition-colors ${on ? "bg-white shadow-card" : "text-muted hover:bg-white/60 hover:text-ink"}`}>
            <Icon name={l.icon} className="size-4.5" />{l.label}
            {l.href === "/account/mail" && unread > 0 && <span className="chip ml-auto px-2.5 text-ink">{unread}<span className="sr-only"> unread</span></span>}
          </Link>
        );
      })}
    </nav>
  );
}
