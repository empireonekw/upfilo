import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { safeNext } from "@/lib/account";
import { getSession } from "@/server/auth";

export const metadata: Metadata = { title: "Email confirmation", robots: { index: false } };

export default async function VerifiedPage({ searchParams }: PageProps<"/email-verified">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const session = await getSession();
  if (query.error && !session)
    return (
      <AuthShell title="That link didn't work">
        <p className="text-lg">It has expired or was already used. Log in with your email and password. If your email still needs confirming, we&apos;ll send a new link.</p>
        <Link href="/login" className="btn mt-6">Go to log in</Link>
      </AuthShell>
    );
  return (
    <AuthShell title={session ? "Your email is confirmed" : "Log in to continue"}>
      <p className="text-lg">{session ? `Welcome, ${session.user.firstName}. Your account is ready.` : "If you've just confirmed your email, you can log in now."}</p>
      <Link href={session ? next : `/login?next=${encodeURIComponent(next)}`} className="btn mt-6">{session ? "Continue" : "Log in"}</Link>
    </AuthShell>
  );
}
