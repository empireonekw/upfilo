import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, PageTitle } from "@/components/account/bits";
import { MarkRead } from "@/components/account/forms";
import { niceDate } from "@/lib/dates";
import { requireUser } from "@/server/auth";
import { mailById } from "@/server/records";

export const metadata: Metadata = { title: "Letter" };

export default async function Letter({ params }: PageProps<"/account/mail/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/account/mail/${id}`);
  const mail = await mailById(id);
  if (!mail || mail.userId !== user.id) notFound();
  return (
    <>
      {!mail.read && <MarkRead id={id} />}
      <p className="mb-3"><Link href="/account/mail" className="link">Mailbox</Link></p>
      <PageTitle title={mail.subject} />
      <section className="card p-6 sm:p-8">
        <Facts rows={[["From", mail.sender], ["For", mail.companyName], ["Received", niceDate(mail.receivedOn)]]} />
        {mail.note && <p className="mt-4 rounded-2xl bg-ground p-4 whitespace-pre-line">{mail.note}</p>}
        {mail.documentId ? <a href={`/api/documents/${mail.documentId}`} download className="btn mt-6">Download the scan</a> : <p className="mt-5 text-muted">There is no scan for this letter.</p>}
      </section>
    </>
  );
}
