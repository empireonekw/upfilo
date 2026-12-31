import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { amount, DocRows, Facts, PageTitle, Pill } from "@/components/account/bits";
import { CompanyForm, MailForm, RemoveFile, StatusForm, UploadForm } from "@/components/account/forms";
import { FormationAnswers, OrderDetails } from "@/components/account/OrderDetails";
import { niceDate } from "@/lib/dates";
import { getEntity } from "@/lib/entities";
import { statusInfo } from "@/lib/status";
import { requireStaff } from "@/server/auth";
import { companyById, companyDocuments, eventsFor, orderByReference, orderTitle } from "@/server/records";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function StaffOrder({ params }: PageProps<"/admin/orders/[reference]">) {
  await requireStaff();
  const { reference } = await params;
  const order = await orderByReference(reference);
  if (!order) notFound();
  const company = (await companyById(order.companyId))!;
  const [docs, events] = await Promise.all([companyDocuments(company.id), eventsFor(reference)]);
  return (
    <div className="wrap pt-8 pb-24">
      <p className="mb-3"><Link href="/admin" className="link">All orders</Link></p>
      <PageTitle title={orderTitle(order)} action={<Pill status={order.status} />}>{order.companyName}</PageTitle>
      <div className="grid items-start gap-3.5 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid gap-3.5">
          <section className="card p-6 sm:p-8">
            <h2 className="title-md">Order</h2>
            <Facts rows={[["Reference", order.reference], ["Ordered", niceDate(order.createdAt)], ["Type", getEntity(company.entity)?.name], ["State", company.state], ["Total", amount(order)], ["Account", order.userId ? "Has an account" : "Ordered without an account"]]} />
            <OrderDetails order={order} />
          </section>
          {order.order && <section className="card p-6 sm:p-8"><h2 className="title-md">Customer&apos;s answers</h2><FormationAnswers order={order.order} /></section>}
          <section className="card p-6 sm:p-8"><h2 className="title-md mb-5">Company record</h2><CompanyForm reference={reference} company={company} /></section>
          <section><h2 className="title-md mt-4 mb-4">Company documents</h2>{docs.length ? <DocRows docs={docs} remove={(d) => <RemoveFile id={d.id} name={d.name} />} /> : <p className="card p-6">None yet.</p>}</section>
        </div>
        <div className="grid gap-3.5">
          <section className="card p-6"><h2 className="title-md mb-5">Update the order</h2><StatusForm reference={reference} status={order.status} total={order.total} /></section>
          <section className="card p-6"><h2 className="title-md mb-5">Add a finished document</h2><UploadForm as="staff" companies={[{ id: company.id, name: company.name, state: company.state }]} /></section>
          <section className="card p-6"><h2 className="title-md mb-5">Add mail</h2><MailForm company={company.id} /></section>
          <section className="card p-6"><h2 className="title-md">History</h2><ul className="mt-3 space-y-2">{events.map((e, i) => <li key={i} className="rounded-xl bg-ground px-4 py-3">{statusInfo[e.status].label}, {niceDate(e.createdAt)}{e.note && <span className="block text-[15px] text-muted">{e.note}</span>}</li>)}</ul></section>
        </div>
      </div>
    </div>
  );
}
