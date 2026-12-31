"use client";

import Link from "next/link";
import { useState } from "react";
import { isEmail } from "@/lib/account";
import { authClient, explain } from "@/lib/auth-client";
import { focusFirst, Notice, PasswordField, TextField } from "./inputs";

export function LoginForm({ next, test, notice }: { next: string; test: boolean; notice?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [failure, setFailure] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!isEmail(email.trim())) found.email = "Enter the email address you signed up with.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    setFailure("");
    setUnverified(false);
    if (Object.keys(found).length) return focusFirst(found);
    setBusy(true);
    const { error } = await authClient.signIn.email({ email: email.trim(), password, rememberMe: remember, callbackURL: `/email-verified?next=${encodeURIComponent(next)}` }, { onSuccess: () => { window.location.assign(next); } });
    if (error) {
      setBusy(false);
      setUnverified(error.code === "EMAIL_NOT_VERIFIED");
      setFailure(explain(error));
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {notice && <Notice kind="good">{notice}</Notice>}
      <TextField id="email" label="Email" type="email" value={email} onValue={(v) => { setEmail(v); setErrors({ ...errors, email: undefined }); }} error={errors.email} autoComplete="email" required />
      <PasswordField id="password" label="Password" value={password} onValue={(v) => { setPassword(v); setErrors({ ...errors, password: undefined }); }} error={errors.password} autoComplete="current-password" required />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-ink" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Keep me logged in</label>
        <Link href="/forgot-password" className="link">Forgot password?</Link>
      </div>
      <div role="alert">{failure && <Notice kind="error">{failure}</Notice>}</div>
      {unverified && test && <Link href="/dev-inbox" className="btn btn-light w-full">Open the test inbox</Link>}
      <button className="btn w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      <p className="text-center text-muted">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`} className="link text-ink">Create an account</Link></p>
    </form>
  );
}
