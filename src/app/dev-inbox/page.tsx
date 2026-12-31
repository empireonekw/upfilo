import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { readDevInbox } from "@/server/email";

export const metadata: Metadata = { title: "Test inbox", robots: { index: false } };

/** Shows emails the site would send. It doesn't exist on the live site. */
export default async function DevInbox() {
  await connection();
  if (process.env.NODE_ENV === "production") notFound();
  const mails = readDevInbox();
  return (
    <section className="wrap max-w-3xl pt-10 pb-24">
      <h1 className="title-lg">Test inbox</h1>
      <p className="mt-3 mb-8 text-muted">Emails the site would send, newest first. This page only works on your computer. No real email leaves it.</p>
      {!mails.length && <p className="card p-7">No emails yet. Create an account to see one here.</p>}
      <ul className="space-y-3.5">
        {mails.map((m) => (
          <li key={m.sentAt + m.to} className="card p-7">
            <p className="text-[15px] break-words text-muted">To {m.to}</p>
            <h2 className="title-md mt-1">{m.subject}</h2>
            <p className="mt-3 whitespace-pre-line">{m.text}</p>
            {m.link && <a href={m.link} className="btn mt-5">Open the link</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
