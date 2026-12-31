import type { Metadata } from "next";
import Link from "next/link";
import { Cta } from "@/components/Cta";
import { Icon, type IconName } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { services } from "@/lib/services";

export const metadata: Metadata = { title: "Services", description: "LLC formation, registered agent, EIN, ITIN, business address and yearly renewals." };

const icons: IconName[] = ["file", "mail", "id", "person", "pin", "repeat"];

export default function Services() {
  return (
    <>
      <PageHead title="From first form" second="to yearly renewal"><p>Six services for US companies. Each page says what it costs and when you may not need it.</p></PageHead>
      <section className="wrap grid gap-3.5 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className={`group flex min-h-72 flex-col p-7 transition-transform hover:-translate-y-1 ${i === 0 ? "glow rounded-3xl md:col-span-2" : i === 5 ? "night rounded-3xl md:col-span-2 lg:col-span-3" : "card"}`}>
            <span className={`tile ${i === 5 ? "bg-honey text-ink" : "tile-dark"}`}><Icon name={icons[i]} /></span>
            <h2 className="mt-auto pt-10 text-[28px] leading-tight tracking-tight">{s.name}</h2>
            <p className={`mt-2 max-w-md ${i === 5 ? "text-white/75" : i === 0 ? "" : "text-muted"}`}>{s.short}</p>
            <p className="mt-5 flex items-center justify-between gap-4 text-[15px]">{s.price}<Icon name="arrow" className="size-4.5 transition-transform group-hover:translate-x-1" /></p>
          </Link>
        ))}
      </section>
      <Cta />
    </>
  );
}
