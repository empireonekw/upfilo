import type { Metadata } from "next";
import Link from "next/link";
import { Cta } from "@/components/Cta";
import { PageHead } from "@/components/PageHead";
import { usd } from "@/lib/packages";
import { stateGuides, states } from "@/lib/states";

export const metadata: Metadata = { title: "LLC filing fees by state", description: "Estimated state filing fees for a new LLC in all 50 states and Washington, DC." };

export default function States() {
  return (
    <>
      <PageHead title="What each state charges" second="to form an LLC"><p>Estimated state filing fees, before our package. We confirm the fee before filing.</p></PageHead>
      <section className="wrap pb-24">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {states.map((s) => {
            const guide = stateGuides.find((g) => g.code === s.code);
            return (
              <li key={s.code}>
                <Link href={guide ? `/states/${guide.slug}` : `/start?state=${s.code}`} className={`flex items-center gap-3.5 p-2.5 pr-5 ${guide ? "card rounded-[20px]" : "pane rounded-[20px] hover:bg-white"}`}>
                  <span className={`tile ${guide ? "tile-dark" : ""}`}>{s.code}</span>
                  <span className="min-w-0 flex-1">{s.name}{guide && <span className="block text-[14px] text-muted">Read the guide</span>}</span>
                  <span className="text-xl tabular-nums">{usd(s.fee)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 max-w-2xl text-muted">Some states add card or online processing charges, and New York and a few others require a newspaper notice at extra cost.</p>
      </section>
      <Cta />
    </>
  );
}
