import type { Metadata } from "next";
import { PageTitle, Empty } from "@/components/account/bits";
import { DeadlineCard } from "@/components/account/DeadlineCard";
import { requireUser } from "@/server/auth";
import { companiesFor } from "@/server/records";

export const metadata: Metadata = { title: "Deadlines" };

export default async function Compliance() {
  const user = await requireUser("/account/compliance");
  const companies = await companiesFor(user.id);
  return (
    <>
      <PageTitle title="Deadlines">The next yearly state report for each company. Federal and state tax returns are separate, so ask your accountant about those.</PageTitle>
      {companies.length ? <div className="grid items-start gap-3.5 md:grid-cols-2">{companies.map((c) => <DeadlineCard key={c.id} company={c} named />)}</div> : <Empty>Deadlines appear here once you have a company.</Empty>}
      <p className="mt-6 max-w-2xl text-[15px] text-muted">Dates come from our state guides. We don&apos;t check them live, so confirm with the state before you rely on one.</p>
    </>
  );
}
