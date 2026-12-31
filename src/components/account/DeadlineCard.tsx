import Link from "next/link";
import { nextDeadline } from "@/lib/compliance";
import { niceDate } from "@/lib/dates";
import type { Company } from "@/server/records";

export function DeadlineCard({ company, named }: { company: Company; named?: boolean }) {
  const due = company.status === "active" ? nextDeadline(company) : null;
  return (
    <section className={`rounded-3xl p-6 sm:p-8 ${due?.kind === "date" && due.days <= 30 ? "bg-honey/45" : "card"}`}>
      <h2 className="title-md break-words">{named ? company.name : "Next state deadline"}</h2>
      {!due ? (
        <p className="mt-3 text-muted">{company.status === "closed" ? "This company is closed." : "Dates appear here once the state approves the company."}</p>
      ) : due.kind === "date" ? (
        <>
          <p className="mt-3 text-[34px] leading-tight tracking-tight">{niceDate(due.date)}</p>
          <p className="text-muted">{due.days === 0 ? "Today" : due.days === 1 ? "Tomorrow" : `In ${due.days} days`}. {due.what}.</p>
          <p className="mt-3">{due.fee}</p>
          <p className="mt-4"><Link href={`/account/services/annual-report?company=${company.id}`} className="link">Ask us to file it</Link></p>
        </>
      ) : <p className="mt-3">{due.what}</p>}
    </section>
  );
}
