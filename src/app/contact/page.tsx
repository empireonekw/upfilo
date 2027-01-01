import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { addressLines, site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `Contact ${site.name} about a new or existing order.` };

export default function Contact() {
  return (
    <>
      <PageHead title="Talk to us" second="about any order"><p>Ask about a package, a state or something you&apos;ve already ordered.</p></PageHead>
      <section className="wrap grid gap-3.5 pb-24 md:grid-cols-2">
        <div className="glow rounded-3xl p-7"><span className="tile tile-dark"><Icon name="phone" /></span><h2 className="title-md mt-8">Phone</h2><p className="mt-2"><a className="link text-xl" href={`tel:${site.phone.dial}`}>{site.phone.shown}</a></p><p className="mt-3 max-w-md">Customers can reach us {site.supportHours}. Have your order reference ready if you have one.</p></div>
        <div className="card p-7"><span className="tile tile-dark"><Icon name="pin" /></span><h2 className="title-md mt-8">Mailing address</h2><address className="mt-2 text-xl not-italic">{addressLines.map((l) => <span key={l} className="block">{l}</span>)}</address><p className="mt-3 max-w-md text-muted">For letters only. Please don&apos;t post original passports or ID.</p></div>
        {site.email && <div className="card p-7 md:col-span-2"><span className="tile tile-dark"><Icon name="mail" /></span><h2 className="title-md mt-8">Email</h2><p className="mt-2"><a className="link text-xl break-words" href={`mailto:${site.email}`}>{site.email}</a></p><p className="mt-3 max-w-md text-muted">Include your order reference if you have one. Never email a Social Security number, passport or card details.</p></div>}
      </section>
    </>
  );
}
