import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/Cta";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { Title } from "@/components/Title";
import { PriceExplorer } from "@/components/PriceExplorer";
import { usd } from "@/lib/packages";
import { getState, stateGuides } from "@/lib/states";

/** Any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => stateGuides.map((g) => ({ slug: g.slug }));
const find = (slug: string) => stateGuides.find((g) => g.slug === slug);

export async function generateMetadata({ params }: PageProps<"/states/[slug]">): Promise<Metadata> {
  const g = find((await params).slug);
  return g ? { title: `Form an LLC in ${getState(g.code)!.name}`, description: g.lead } : {};
}

export default async function StatePage({ params }: PageProps<"/states/[slug]">) {
  const g = find((await params).slug);
  if (!g) notFound();
  const s = getState(g.code)!;
  return (
    <>
      <PageHead title="Form an LLC" second={`in ${s.name}`}>
        <p>{g.lead}</p>
        <Link href={`/start?state=${s.code}`} className="btn mt-8 text-white">Start in {s.name}<Icon name="arrow" className="size-4" /></Link>
      </PageHead>
      <section className="wrap pb-24">
        <div className="glow rounded-[36px] p-2.5">
          <dl className="grid gap-2 md:grid-cols-3">
            <div className="glass p-6"><dt>To form</dt><dd><span className="mt-4 block text-[60px] leading-none tracking-[-.045em]">{usd(s.fee)}</span><span className="mt-3 block">Estimated state filing fee, paid once.</span></dd></div>
            <div className="glass p-6"><dt>To keep, each year</dt><dd className="mt-4 text-xl">{g.yearly}</dd></div>
            <div className="glass p-6"><dt>When it&apos;s due</dt><dd className="mt-4 text-xl">{g.due}.</dd></div>
          </dl>
        </div>
        <div className="mt-3.5 grid gap-3.5 md:grid-cols-2">{g.points.map((p) => <div key={p.title} className="card p-7"><h2 className="title-md">{p.title}</h2><p className="mt-2 text-muted">{p.text}</p></div>)}</div>
        <Title first="Your total" second={`in ${s.name}`} className="mt-20 mb-8" />
        <PriceExplorer initialState={s.code} />
      </section>
      <Cta title={`Ready to start in ${s.name}?`} href={`/start?state=${s.code}`} />
    </>
  );
}
