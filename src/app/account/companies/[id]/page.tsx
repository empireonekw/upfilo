import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { companyFacts, CompanyPill, DocRows, Facts, OrderRows, PageTitle } from "@/components/account/bits";
import { DeadlineCard } from "@/components/account/DeadlineCard";
import { FormationAnswers } from "@/components/account/OrderDetails";
import { niceDate } from "@/lib/dates";
import { requireUser } from "@/server/auth";
import { companyDocuments, ordersFor, ownCompany } from "@/server/records";

export const metadata: Metadata = { title: "Company" };

export default async function CompanyPage({ params }: PageProps<"/account/companies/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/account/companies/${id}`);
  const company = await ownCompany(user.id, id);
  if (!company) notFound();
  const orders = (await ordersFor(user.id)).filter((o) => o.companyId === id);
  const docs = await companyDocuments(id);
  const formation = orders.find((o) => o.order)?.order;
  return (
    <>
      <p className="mb-3"><Link href="/account" className="link">All companies</Link></p>
      <PageTitle title={company.name} action={<Link href={`/account/services?company=${id}`} className="btn">Order a service</Link>} />
      <p className="-mt-4 mb-6"><CompanyPill status={company.status} /></p>
      <div className="grid items-start gap-3.5 xl:grid-cols-2">
        <section className="card p-6 sm:p-8"><h2 className="title-md">Company facts</h2><Facts rows={companyFacts(company)} /></section>
        <div className="grid gap-3.5">
          <section className="card p-6 sm:p-8">
            <h2 className="title-md">Registered agent</h2>
            <Facts rows={[["Agent", company.agentName], ["Address", company.agentAddress], ["Renews on", company.agentRenews && niceDate(company.agentRenews)]]} />
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2"><Link href={`/account/services/change-agent?company=${id}`} className="link">Change agent</Link><Link href={`/account/services/new-agent?company=${id}`} className="link">Add one in another state</Link></p>
          </section>
          <DeadlineCard company={company} />
        </div>
      </div>
      {formation && <section className="card mt-3.5 p-6 sm:p-8"><h2 className="title-md">What you told us</h2><FormationAnswers order={formation} /><p className="mt-3 text-[15px] text-muted">Something wrong? <Link href="/contact" className="link">Tell us</Link> before we file. After filing, use an <Link href={`/account/services/amendment?company=${id}`} className="link">amendment</Link>.</p></section>}
      <section className="mt-10"><h2 className="title-md mb-4">Orders</h2>{orders.length ? <OrderRows orders={orders} /> : <p className="card p-6">No orders for this company.</p>}</section>
      <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="title-md">Documents</h2><Link href={`/account/documents?company=${id}#upload`} className="link py-2">Upload a file</Link></div>{docs.length ? <DocRows docs={docs} /> : <p className="card p-6">No documents yet.</p>}</section>
    </>
  );
}
