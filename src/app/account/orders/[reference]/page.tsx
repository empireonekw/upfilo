import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { amount, Facts, lastStep, PageTitle, Pill, Progress } from "@/components/account/bits";
import { PrintButton } from "@/components/account/forms";
import { OrderDetails } from "@/components/account/OrderDetails";
import { niceDate } from "@/lib/dates";
import { addressLine, site } from "@/lib/site";
import { statusInfo } from "@/lib/status";
import { requireUser } from "@/server/auth";
import { eventsFor, orderByReference, orderTitle } from "@/server/records";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/account/orders/[reference]">) {
  const { reference } = await params;
  const user = await requireUser(`/account/orders/${reference}`);
  const order = await orderByReference(reference);
  if (!order || order.userId !== user.id) notFound();
  const events = await eventsFor(reference);
  const note = events[0]?.note;
  return (
    <>
      <p className="mb-3 print:hidden"><Link href="/account/orders" className="link">All orders</Link></p>
      <PageTitle title={orderTitle(order)} action={<PrintButton>Print receipt</PrintButton>}>{order.companyName}</PageTitle>

      <section className={`rounded-3xl p-6 sm:p-8 print:hidden ${order.status === "attention" ? "bg-honey/45" : "card"}`}>
        <div className="flex flex-wrap items-center gap-3"><Pill status={order.status} /><p className="text-lg">{statusInfo[order.status].text}</p></div>
        {note && <p className="mt-4 rounded-2xl bg-white p-4 whitespace-pre-line">{note}</p>}
        {order.status === "attention" && <p className="mt-4"><Link href={`/account/documents?company=${order.companyId}#upload`} className="link">Upload a file</Link> or <Link href="/contact" className="link">contact us</Link>.</p>}
        {order.status !== "cancelled" && <div className="mt-7"><Progress status={order.status} last={lastStep(events)} /></div>}
      </section>

      <section className="card mt-3.5 p-6 sm:p-8">
        <h2 className="title-md">Receipt</h2>
        <Facts rows={[["Reference", order.reference], ["Ordered", niceDate(order.createdAt)], ["From", `${site.name}, ${addressLine}`], ["Phone", site.phone.shown], ["Ordered by", user.name], ["Company", order.companyName]]} />
        <OrderDetails order={order} />
        <p className="mt-5 flex justify-between gap-4 border-t border-line pt-5 text-xl"><span>Total</span><span className="tabular-nums">{amount(order)}</span></p>
        <p className="mt-3 text-[15px] text-muted">This is a test order. No payment was taken.</p>
      </section>

      {events.length > 0 && (
        <section className="card mt-3.5 p-6 sm:p-8 print:hidden">
          <h2 className="title-md">History</h2>
          <ul className="mt-4 space-y-2">{events.map((e, i) => <li key={i} className="rounded-xl bg-ground px-4 py-3"><span className="flex justify-between gap-4"><span>{statusInfo[e.status].label}</span><span className="text-muted">{niceDate(e.createdAt)}</span></span>{e.note && <span className="mt-1 block text-[15px] whitespace-pre-line text-muted">{e.note}</span>}</li>)}</ul>
        </section>
      )}
    </>
  );
}
