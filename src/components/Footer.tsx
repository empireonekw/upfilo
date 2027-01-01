import Link from "next/link";
import { services } from "@/lib/services";
import { addressLine, site } from "@/lib/site";
import { getState, stateGuides } from "@/lib/states";

export function Footer() {
  const groups = [
    { title: "Services", links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.name })) },
    { title: "States", links: [...stateGuides.map((g) => ({ href: `/states/${g.slug}`, label: getState(g.code)!.name })), { href: "/states", label: "All state fees" }] },
    { title: "Company", links: [{ href: "/pricing", label: "Pricing" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }, { href: "/track", label: "Track an order" }] },
    { title: "Legal", links: [{ href: "/legal/terms", label: "Terms" }, { href: "/legal/privacy", label: "Privacy" }, { href: "/legal/refunds", label: "Refunds" }] },
  ];
  return (
    <footer className="print:hidden overflow-hidden bg-linear-to-b from-ground via-[#dbe9f1] via-60% to-[#a9d3f0] pt-10">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4">
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="font-medium">{g.title}</h2>
            <ul className="mt-2">{g.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1.5 text-muted hover:text-ink">{l.label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <address className="wrap mt-12 flex flex-wrap gap-x-8 gap-y-1 not-italic">
        <a href={`tel:${site.phone.dial}`} className="link py-1.5">{site.phone.shown}</a>
        <span className="py-1.5">{addressLine}</span>
      </address>
      <p className="wrap mt-5 text-[15px] text-[#4a504d]">
        <span className="block max-w-3xl">{site.name} prepares and files documents from the information you give us. We are not a law firm, an accounting firm or a government agency, and we don&apos;t give legal or tax advice. States and the IRS make their own decisions.</span>
      </p>
      <p aria-hidden className="-mb-[.1em] mt-8 bg-linear-to-b from-white/95 to-white/20 bg-clip-text text-center text-[30vw] leading-none font-medium tracking-[-.05em] text-transparent select-none">{site.name}</p>
    </footer>
  );
}
