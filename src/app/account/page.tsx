import type { Metadata } from "next";
import Link from "next/link";
import { CompanyPill, OrderRows } from "@/components/account/bits";
import { DiscardDraft } from "@/components/account/forms";
import { LogOutButton } from "@/components/auth/AccountForms";
import { Icon } from "@/components/Icon";
import { getEntity } from "@/lib/entities";
import { requireUser } from "@/server/auth";
import { companiesFor, ordersFor, tasksFor } from "@/server/records";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await requireUser();
  const [tasks, companies, orders] = await Promise.all([tasksFor(user.id), companiesFor(user.id), ordersFor(user.id)]);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="title-lg font-medium break-words">Hello, {user.firstName}.<span className="block font-normal text-soft">{tasks.length === 0 ? "Nothing needs you today." : tasks.length === 1 ? "One thing to do." : `${tasks.length} things to do.`}</span></h1>
        <LogOutButton />
      </div>

      {tasks.length > 0 && (
        <section className="glow rise mt-7 rounded-[32px] p-2.5" aria-label="To do">
          <ul className="glass space-y-2 p-3">
            {tasks.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-white p-4">
                <span className={`tile ${t.urgent ? "bg-honey" : "bg-ground"} shadow-none`}><Icon name={t.id.startsWith("mail") ? "mail" : t.id.startsWith("id-") ? "id" : "bell"} /></span>
                <span className="min-w-0 flex-1 basis-56"><span className="block text-lg">{t.title}</span><span className="block text-[15px] break-words text-muted">{t.text}</span></span>
                {t.id === "draft" && <DiscardDraft />}
                <Link href={t.href} className="btn min-h-11 px-4 py-2">{t.action}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="title-md">Your companies</h2><Link href="/start" className="btn btn-light min-h-11 px-4 py-2"><Icon name="plus" className="size-4" />Start a new company</Link></div>
        {companies.length ? (
          <ul className="grid gap-3.5 md:grid-cols-2">
            {companies.map((c) => (
              <li key={c.id}>
                <Link href={`/account/companies/${c.id}`} className="card flex h-full items-start gap-4 p-5 transition-transform hover:-translate-y-0.5">
                  <span className="tile tile-dark">{c.state}</span>
                  <span className="min-w-0 flex-1"><span className="block text-xl break-words">{c.name}</span><span className="mb-3 block text-[15px] text-muted">{getEntity(c.entity)?.name}{c.formedHere ? "" : ", formed elsewhere"}</span><CompanyPill status={c.status} /></span>
                  <Icon name="arrow" className="mt-1 size-4.5 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card p-7"><p className="text-lg">Your companies appear here once you place an order. Already have one? You can <Link href="/account/services" className="link">order a service</Link> for it.</p></div>
        )}
      </section>

      {orders.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between"><h2 className="title-md">Latest orders</h2><Link href="/account/orders" className="link py-2">All orders</Link></div>
          <OrderRows orders={orders.slice(0, 3)} />
          <p className="mt-4 text-[15px] text-muted">These are test orders. Nothing was charged or filed.</p>
        </section>
      )}
    </>
  );
}
