import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ResetForms";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPage() {
  return <AuthShell title="Reset your password" intro={<p>We&apos;ll email you a link to choose a new one.</p>}><ForgotForm test={process.env.NODE_ENV !== "production"} /></AuthShell>;
}
