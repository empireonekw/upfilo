"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { checkPassword, isEmail, MIN_PASSWORD } from "@/lib/account";
import { authClient, explain } from "@/lib/auth-client";
import { focusFirst, Notice, PasswordField, TextField } from "./inputs";

export function ForgotForm({ test }: { test: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFailure("");
    if (!isEmail(email.trim())) {
      setError("Enter an email address like name@example.com.");
      return focusFirst({ email: true });
    }
    setBusy(true);
    const { error: failed } = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: "/reset-password" });
    setBusy(false);
    if (failed) return setFailure(explain(failed));
    setSent(true);
  }

  if (sent)
    return (
      <div role="status">
        <p className="text-lg">If <strong className="font-medium break-words">{email.trim()}</strong> has an account, a reset link is on its way. It works for one hour.</p>
        <div className="mt-7 flex flex-wrap gap-3">{test && <Link href="/dev-inbox" className="btn">Open the test inbox</Link>}<Link href="/login" className="btn btn-light">Back to log in</Link></div>
      </div>
    );
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <TextField id="email" label="Email" type="email" value={email} onValue={(v) => { setEmail(v); setError(""); }} error={error} autoComplete="email" required />
      <div role="alert">{failure && <Notice kind="error">{failure}</Notice>}</div>
      <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
      <p className="text-center"><Link href="/login" className="link">Back to log in</Link></p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFailure("");
    const problem = checkPassword(password);
    if (problem) {
      setError(problem);
      return focusFirst({ password: true });
    }
    setBusy(true);
    const { error: failed } = await authClient.resetPassword({ newPassword: password, token });
    if (!failed) return router.push("/login?reset=1");
    setBusy(false);
    setFailure(explain(failed));
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <PasswordField id="password" label="New password" hint={`At least ${MIN_PASSWORD} characters. This logs you out everywhere else.`} value={password} onValue={(v) => { setPassword(v); setError(""); }} error={error} autoComplete="new-password" maxLength={128} required />
      <div role="alert">{failure && <Notice kind="error">{failure} <Link href="/forgot-password" className="underline">Get a new link</Link></Notice>}</div>
      <button className="btn w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
    </form>
  );
}
