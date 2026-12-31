import type { Metadata } from "next";
import { Check } from "@/components/Check";
import { Cta } from "@/components/Cta";
import { Faq } from "@/components/Faq";
import { PageHead } from "@/components/PageHead";
import { PriceExplorer } from "@/components/PriceExplorer";
import { Title } from "@/components/Title";
import { comparison, packages, prices, renewals, usd } from "@/lib/packages";
import { homeFaqs } from "@/lib/services";

export const metadata: Metadata = { title: "LLC packages and pricing", description: "Compare four LLC packages, see the total with your state's fee, and check what renews next year." };

const gap = "pb-[clamp(56px,7.5vw,104px)]";

export default function Pricing() {
  const renews = [
    { what: "Registered agent", price: usd(renewals.agent), note: "Every package" },
    { what: "Mailing address", price: `${usd(prices.sharedAddressYear)} or ${usd(prices.uniqueAddressYear)}`, note: "Shared or unique" },
    { what: "Our service fee", price: usd(renewals.service), note: "Alerts and support" },
  ];
  return (
    <>
      <PageHead title="Pay for the package." second="Know the renewal."><p>Your total is the package plus your state&apos;s fee. Choose a state to see it.</p></PageHead>
      <section className={gap}><div className="wrap"><PriceExplorer /></div></section>
      <section className={gap}>
        <div className="wrap">
          <Title first="Side by side" second="every feature" />
          <div className="card relative mt-8 overflow-x-auto px-2 pb-3 sm:px-5" tabIndex={0} role="region" aria-label="Package comparison">
            <table className="w-full min-w-[720px] text-left">
              <thead><tr><th className="p-4 font-normal text-muted">Feature</th>{packages.map((p) => <th key={p.id} className="w-[15.5%] p-4 text-lg font-medium">{p.name}<span className="block text-[15px] font-normal text-muted">{usd(p.price)}</span></th>)}</tr></thead>
              {comparison.map((g) => (
                <tbody key={g.group}>
                  <tr><th colSpan={5} scope="colgroup" className="rounded-xl bg-ground px-4 py-2.5 text-[15px] font-medium">{g.group}</th></tr>
                  {g.rows.map((r) => <tr key={r.label} className="border-b border-ground last:border-0"><th scope="row" className="p-4 font-normal">{r.label}</th>{r.cells.map((c, i) => <td key={i} className="p-4">{c === true ? <><Check dark={packages[i].recommended} /><span className="sr-only">Included</span></> : c === false ? <span className="text-muted">No</span> : c}</td>)}</tr>)}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>
      <section className={gap}>
        <div className="wrap"><div className="night rounded-[32px] p-7 sm:p-12">
          <h2 className="title-lg">After the first year<span className="block text-white/60">this is what renews</span></h2>
          <dl className="mt-10 grid gap-3 md:grid-cols-3">{renews.map((r) => <div key={r.what} className="rounded-3xl bg-white/8 p-6"><dt className="text-white/75">{r.what}</dt><dd><span className="mt-3 block text-[42px] leading-none tracking-tight">{r.price}</span><span className="mt-3 block text-white/75">a year. {r.note}.</span></dd></div>)}</dl>
          <p className="mt-8 max-w-2xl text-white/75">Many states charge their own yearly fee as well, and phone numbers renew separately. We remind you before a renewal.</p>
        </div></div>
      </section>
      <section className={gap}><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr]"><Title first="Questions" second="about pricing" /><Faq items={homeFaqs} /></div></section>
      <Cta />
    </>
  );
}
