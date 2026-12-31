import type { Metadata } from "next";
import { Empty, OrderRows, PageTitle } from "@/components/account/bits";
import { niceDate } from "@/lib/dates";
import { priceOrder, usd } from "@/lib/order";
import { renewals } from "@/lib/packages";
import { requireUser } from "@/server/auth";
import { companiesFor, ordersFor } from "@/server/records";

export const metadata: Metadata = { title: "Billing" };

export default async function Billing() {
  const user = await requireUser("/account/billing");
  const [orders, companies] = await Promise.all([ordersFor(user.id), companiesFor(user.id)]);
  const yearly = orders.filter((o) => o.order && o.status !== "cancelled");
  return (
    <>
      <PageTitle title="Billing">What you have ordered, and what comes back each year.</PageTitle>
      <section className="card p-6 sm:p-8"><h2 className="title-md">Payment method</h2><p className="mt-2 text-muted">You can add a card here once payments open. Please don&apos;t send card details by email or message.</p></section>
      <h2 className="title-md mt-10 mb-4">Yearly renewals</h2>
      {yearly.length ? (
        <ul className="grid gap-3.5 md:grid-cols-2">
          {yearly.map((o) => {
            const price = priceOrder(o.order!);
            const renews = companies.find((c) => c.id === o.companyId)?.agentRenews;
            return price && (
              <li key={o.reference} className="card p-6">
                <p className="text-lg break-words">{o.companyName}</p>
                <p className="mt-1 text-[34px] leading-tight tracking-tight">{usd(price.yearly)}<span className="text-lg text-muted"> a year</span></p>
                <p className="mt-2 text-[15px] text-muted">Agent {usd(renewals.agent)}, address {usd(price.pkg.addressRenewal)}, service {usd(renewals.service)}. State fees and phone renewal are extra.</p>
                <p className="mt-2 text-[15px]">{renews ? `Agent renews ${niceDate(renews)}` : "Starts in year two"}. We ask before we charge.</p>
              </li>
            );
          })}
        </ul>
      ) : <Empty>Nothing renews yet.</Empty>}
      <h2 className="title-md mt-10 mb-4">Receipts</h2>
      {orders.length ? <OrderRows orders={orders} /> : <Empty>Receipts appear here after an order.</Empty>}
    </>
  );
}
