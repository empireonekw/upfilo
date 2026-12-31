import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/account/bits";
import { Icon } from "@/components/Icon";
import { catalog, catalogGroups } from "@/lib/catalog";
import { usd } from "@/lib/packages";
import { requireUser } from "@/server/auth";
import { ownCompany } from "@/server/records";

export const metadata: Metadata = { title: "Order a service" };

export default async function Services({ searchParams }: PageProps<"/account/services">) {
  const user = await requireUser("/account/services");
  const { company: wanted } = await searchParams;
  const company = typeof wanted === "string" ? await ownCompany(user.id, wanted) : null;
  return (
    <>
      <PageTitle title="Services">{company ? `For ${company.name}.` : "For companies you formed here or anywhere else."} Where no price is shown, we quote first and you decide.</PageTitle>
      {catalogGroups.map((g) => (
        <section key={g} className="mb-10">
          <h2 className="title-md mb-4">{g}</h2>
          <ul className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {catalog.filter((c) => c.group === g).map((c) => (
              <li key={c.slug}>
                <Link href={`/account/services/${c.slug}${company ? `?company=${company.id}` : ""}`} className="card flex h-full flex-col p-5 transition-transform hover:-translate-y-0.5">
                  <span className="mb-4 flex items-center justify-between"><span className="tile bg-ground shadow-none"><Icon name={c.icon} /></span><span className="text-[15px] text-muted">{c.price === null ? "Quote first" : usd(c.price)}</span></span>
                  <span className="text-lg">{c.name}</span><span className="mt-1 text-[15px] text-muted">{c.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
