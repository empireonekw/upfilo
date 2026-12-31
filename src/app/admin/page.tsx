import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { DocRows, Empty, OrderRows, PageTitle } from "@/components/account/bits";
import { RemoveFile, UploadForm } from "@/components/account/forms";
import { isStatus, statusInfo, type Status } from "@/lib/status";
import { requireStaff } from "@/server/auth";
import { allOrders, orderTitle, templates } from "@/server/records";

export const metadata: Metadata = { title: "Staff area", robots: { index: false } };

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  await requireStaff();
  const query = await searchParams;
  const q = String(query.q ?? "").trim().toLowerCase();
  const status = isStatus(query.status) ? query.status : null;
  const [all, docs] = await Promise.all([allOrders(), templates()]);
  const shown = all.filter((o) => (!status || o.status === status) && (!q || `${o.reference} ${o.companyName} ${orderTitle(o)} ${o.order?.email ?? ""}`.toLowerCase().includes(q)));
  return (
    <div className="wrap pt-8 pb-24">
      <PageTitle title="Staff area" action={<Link href="/account" className="link">Your own account</Link>}>Open an order to update it, add documents or send mail.</PageTitle>
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-1.5">
        {[null, ...(Object.keys(statusInfo) as Status[])].map((s) => <Link key={s ?? "all"} href={s ? `/admin?status=${s}` : "/admin"} aria-current={s === status ? "true" : undefined} className={`rounded-xl px-3.5 py-2 text-[15px] ${s === status ? "bg-ink text-white" : "bg-white/60 hover:bg-white"}`}>{s ? statusInfo[s].label : "All"} {all.filter((o) => !s || o.status === s).length}</Link>)}
      </nav>
      <Form action="/admin" className="mb-4 flex gap-2">{status && <input type="hidden" name="status" value={status} />}<input key={q} name="q" defaultValue={q} aria-label="Search orders" placeholder="Company, email, service or reference" className="field max-w-md" /><button className="btn btn-light">Search</button></Form>
      {shown.length ? <OrderRows orders={shown} base="/admin/orders" /> : <Empty>No orders here.</Empty>}
      <h2 className="title-md mt-12 mb-4">Templates every customer can download</h2>
      <div className="grid items-start gap-3.5 lg:grid-cols-[1.4fr_1fr]">
        {docs.length ? <DocRows docs={docs} remove={(d) => <RemoveFile id={d.id} name={d.name} />} /> : <Empty>None yet. Only add papers a US lawyer has checked.</Empty>}
        <section className="card p-6"><UploadForm as="template" companies={[]} /></section>
      </div>
    </div>
  );
}
