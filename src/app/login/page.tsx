import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeNext } from "@/lib/account";
import { getSession } from "@/server/auth";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getSession()) redirect(next);
  return (
    <AuthShell title="Welcome back" intro={<p>Log in to see your orders.</p>}>
      <LoginForm next={next} test={process.env.NODE_ENV !== "production"} notice={query.reset ? "Your password is changed. Log in with the new one." : undefined} />
    </AuthShell>
  );
}
