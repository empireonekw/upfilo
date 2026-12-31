import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/account/bits";
import { ServiceForm } from "@/components/account/forms";
import { getCatalogItem } from "@/lib/catalog";
import { usd } from "@/lib/packages";
import { requireUser } from "@/server/auth";
import { companiesFor } from "@/server/records";

export async function generateMetadata({ params }: PageProps<"/account/services/[slug]">): Promise<Metadata> {
  return { title: getCatalogItem((await params).slug)?.name };
}

export default async function OrderService({ params, searchParams }: PageProps<"/account/services/[slug]">) {
  const item = getCatalogItem((await params).slug);
  if (!item) notFound();
  const user = await requireUser(`/account/services/${item.slug}`);
  const companies = (await companiesFor(user.id)).filter((c) => c.status !== "closed").map(({ id, name, state }) => ({ id, name, state }));
  const wanted = (await searchParams).company;
  return (
    <>
      <p className="mb-3"><Link href="/account/services" className="link">All services</Link></p>
      <PageTitle title={item.name}>{item.short}</PageTitle>
      <div className="grid items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <ServiceForm slug={item.slug} fields={item.fields} companies={companies} initial={companies.find((c) => c.id === wanted)?.id} priced={item.price !== null} />
        <aside className="night rounded-3xl p-7 max-xl:-order-1">
          <p className="text-white/75">Our price</p>
          <p className="text-[40px] leading-tight tracking-tight">{item.price === null ? "Quote first" : usd(item.price)}</p>
          <p className="mt-1 text-[15px] text-white/75">{item.price === null ? "We reply with the full cost, including government fees. You owe nothing until you accept it." : "Government fees, if any, are confirmed before you pay."}</p>
          <h2 className="mt-6 font-medium">Good to know</h2><p className="mt-1 text-white/85">{item.know}</p>
        </aside>
      </div>
    </>
  );
}
