import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `Contact ${site.name} about a new or existing order.` };

export default function Contact() {
  return (
    <>
      <PageHead title="Talk to us" second="about any order"><p>Ask about a package, a state or something you&apos;ve already ordered.</p></PageHead>
      <section className="wrap grid gap-3.5 pb-24 md:grid-cols-2">
        <div className="card p-7"><span className="tile tile-dark"><Icon name="mail" /></span><h2 className="title-md mt-8">Email</h2><p className="mt-2"><a className="link text-xl break-words" href={`mailto:${site.email}`}>{site.email}</a></p><p className="mt-3 max-w-md text-muted">Include your order reference if you have one. Never email a Social Security number, passport or card details.</p></div>
        <div className="glow rounded-3xl p-7"><span className="tile"><Icon name="bell" /></span><h2 className="title-md mt-8">Phone and WhatsApp</h2><p className="mt-2 max-w-md">Customers can reach us {site.supportHours}. You receive the number with your order.</p></div>
      </section>
    </>
  );
}
