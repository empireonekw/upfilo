"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/Field";
import { Select } from "@/components/Select";
import { checkPassword, checkProfile, MIN_PASSWORD, type FieldErrors, type Profile } from "@/lib/account";
import { authClient, explain } from "@/lib/auth-client";
import type { Country } from "@/lib/countries";
import { focusFirst, Notice, PasswordField, TextField } from "./inputs";

type Result = { kind: "error" | "good"; text: string } | null;

export function ProfileForm({ initial, email, countries }: { initial: Profile; email: string; countries: Country[] }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<Profile>>({});
  const [result, setResult] = useState<Result>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof Profile, value: string) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); setResult(null); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = checkProfile(form);
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);
    setBusy(true);
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const { error } = await authClient.updateUser({ name: `${firstName} ${lastName}`, firstName, lastName, phone: form.phone.trim(), country: form.country });
    setBusy(false);
    setResult(error ? { kind: "error", text: explain(error) } : { kind: "good", text: "Details saved." });
    if (!error) router.refresh();
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <p className="text-muted">Email: <span className="break-words text-ink">{email}</span></p>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="firstName" label="First name" value={form.firstName} onValue={(v) => set("firstName", v)} error={errors.firstName} autoComplete="given-name" maxLength={80} />
        <TextField id="lastName" label="Last name" value={form.lastName} onValue={(v) => set("lastName", v)} error={errors.lastName} autoComplete="family-name" maxLength={80} />
      </div>
      <Field id="country" label="Country you live in" error={errors.country}>
        <Select id="country" label="Country you live in" options={countries.map((c) => ({ value: c.code, label: c.name, tag: c.code }))} value={form.country} onChange={(v) => set("country", v)} invalid={!!errors.country} />
      </Field>
      <TextField id="phone" label="Phone (optional)" type="tel" value={form.phone} onValue={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" maxLength={20} />
      <div role="status">{result && <Notice kind={result.kind}>{result.text}</Notice>}</div>
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save details"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ currentPassword?: string; newPassword?: string }>({});
  const [result, setResult] = useState<Result>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    const found: typeof errors = {};
    if (!current) found.currentPassword = "Enter your current password.";
    const problem = checkPassword(password);
    if (problem) found.newPassword = problem;
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);
    setBusy(true);
    const { error } = await authClient.changePassword({ currentPassword: current, newPassword: password, revokeOtherSessions: true });
    setBusy(false);
    if (error) return setResult({ kind: "error", text: explain(error) });
    setCurrent("");
    setPassword("");
    setResult({ kind: "good", text: "Password changed. Other devices have been logged out." });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <PasswordField id="currentPassword" label="Current password" value={current} onValue={(v) => { setCurrent(v); setErrors({}); }} error={errors.currentPassword} autoComplete="current-password" />
      <PasswordField id="newPassword" label="New password" hint={`At least ${MIN_PASSWORD} characters`} value={password} onValue={(v) => { setPassword(v); setErrors({}); }} error={errors.newPassword} autoComplete="new-password" maxLength={128} />
      <div role="status">{result && <Notice kind={result.kind}>{result.text}</Notice>}</div>
      <button className="btn btn-light" disabled={busy}>{busy ? "Changing…" : "Change password"}</button>
    </form>
  );
}

export function LogOutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="btn btn-light" disabled={busy} onClick={async () => {
      setBusy(true);
      const { error } = await authClient.signOut();
      if (error) return setBusy(false);
      try { sessionStorage.removeItem("llc-order-draft"); } catch { /* storage can be blocked */ }
      // A full load, so no page from this account stays in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    }}>{busy ? "Logging out…" : "Log out"}</button>
  );
}
