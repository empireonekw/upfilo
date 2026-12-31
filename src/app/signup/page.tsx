import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { safeNext } from "@/lib/account";
import { listCountries } from "@/lib/countries";
import { getSession } from "@/server/auth";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function SignUpPage({ searchParams }: PageProps<"/signup">) {
  const next = safeNext((await searchParams).next);
  if (await getSession()) redirect(next);
  return (
    <AuthShell title="Create your account" intro={<p>Please don&apos;t use a Social Security or passport number anywhere here. We never ask for one.</p>}>
      <SignUpForm countries={listCountries()} next={next} test={process.env.NODE_ENV !== "production"} />
    </AuthShell>
  );
}
