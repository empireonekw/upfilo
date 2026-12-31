import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Choose a new password">
      {typeof token === "string" && token ? <ResetForm token={token} /> : <><p className="text-lg">This link has expired or was already used.</p><Link href="/forgot-password" className="btn mt-6">Get a new link</Link></>}
    </AuthShell>
  );
}
