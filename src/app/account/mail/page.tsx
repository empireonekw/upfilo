import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageTitle } from "@/components/account/bits";
import { niceDate } from "@/lib/dates";
import { requireUser } from "@/server/auth";
import { companiesFor, mailFor } from "@/server/records";

export const metadata: Metadata = { title: "Mailbox" };

export default async function Mailbox() {
  const user = await requireUser("/account/mail");
  const mail = await mailFor(user.id);
  const addresses = (await companiesFor(user.id)).filter((c) => c.address);
  return (
    <>
      <PageTitle title="Mailbox">Letters that reach your registered agent or business address.</PageTitle>
      {addresses.length > 0 && <ul className="mb-3.5 grid gap-3.5 md:grid-cols-2">{addresses.map((c) => <li key={c.id} className="pane p-5"><span className="block text-[15px] text-muted">{c.name}</span>{c.address}</li>)}</ul>}
      {mail.length ? (
        <ul className="card divide-y divide-line p-2">
          {mail.map((m) => (
            <li key={m.id}>
              <Link href={`/account/mail/${m.id}`} className="grid grid-cols-[46px_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-3 hover:bg-ground">
                <span className={`tile shadow-none ${m.read ? "bg-ground" : "bg-honey"}`}>{m.state}</span>
                <span className="min-w-0"><span className={`block text-lg break-words ${m.read ? "" : "font-medium"}`}>{m.subject}</span><span className="block text-[15px] break-words text-muted">{m.sender}, for {m.companyName}</span></span>
                <span className="text-right text-[15px]">{niceDate(m.receivedOn)}<span className="block text-muted">{m.read ? "Read" : "New"}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <Empty>No mail yet. We email you when a letter arrives.</Empty>}
    </>
  );
}
