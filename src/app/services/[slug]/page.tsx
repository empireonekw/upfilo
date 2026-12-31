import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "@/components/Check";
import { Cta } from "@/components/Cta";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { Title } from "@/components/Title";
import { getService, services } from "@/lib/services";

/** Any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const s = getService((await params).slug);
  return s ? { title: s.name, description: s.answer } : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const s = getService((await params).slug);
  if (!s) notFound();
  return (
    <>
      <PageHead title={s.name}>
        <p>{s.answer}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3"><Link href="/start" className="btn">Start my LLC<Icon name="arrow" className="size-4" /></Link><span className="text-ink">{s.price}</span></div>
      </PageHead>
      <section className="wrap grid gap-3.5 pb-24 lg:grid-cols-3">
        <div className="card p-7"><h2 className="title-md">What you get</h2><ul className="mt-6 space-y-3.5">{s.get.map((g) => <li key={g} className="flex gap-3"><Check dark />{g}</li>)}</ul></div>
        <div className="card p-7"><h2 className="title-md">How it works</h2><ol className="mt-5 space-y-2">{s.steps.map((t, i) => <li key={t} className="flex items-center gap-3.5 rounded-2xl bg-ground p-3"><span className="tile size-9 rounded-xl text-[15px]">{i + 1}</span>{t}</li>)}</ol></div>
        <div className="glow rounded-3xl p-2.5"><div className="glass flex h-full flex-col justify-end p-6"><h2 className="title-md">Good to know</h2><p className="mt-3 text-lg">{s.good}</p></div></div>
      </section>
      <section className="wrap grid gap-10 pb-24 lg:grid-cols-[1fr_1.7fr]"><Title first="Questions" second={`about ${s.name === "EIN (tax ID)" ? "your EIN" : s.name === "ITIN" ? "ITINs" : s.name === "LLC formation" ? "forming an LLC" : s.name.toLowerCase().replace("registered agent", "the agent").replace("business address", "the address")}`} /><Faq items={s.faqs} /></section>
      <Cta />
    </>
  );
}
