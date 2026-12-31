import "server-only";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { site } from "@/lib/site";

export type Email = { to: string; subject: string; text: string; link?: string };
export type DevEmail = Email & { sentAt: string };

const inbox = () => path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "dev-inbox.json");
const isLive = () => process.env.NODE_ENV === "production";

/** On the live site, email needs a provider. Locally it goes to /dev-inbox. */
export const canSendEmail = () => !isLive() || Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export function readDevInbox(): DevEmail[] {
  if (isLive() || !existsSync(inbox())) return [];
  try {
    return JSON.parse(readFileSync(inbox(), "utf8"));
  } catch {
    return [];
  }
}

export async function sendEmail(mail: Email) {
  const text = `${mail.text}${mail.link ? `\n\n${mail.link}` : ""}\n\n${site.name}`;
  if (!isLive()) {
    mkdirSync(path.dirname(inbox()), { recursive: true });
    writeFileSync(inbox(), JSON.stringify([{ ...mail, sentAt: new Date().toISOString() }, ...readDevInbox()].slice(0, 30), null, 2));
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: mail.to, subject: mail.subject, text }),
  });
  if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
}
