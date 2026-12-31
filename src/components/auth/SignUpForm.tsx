"use client";

import Link from "next/link";
import { useState } from "react";
import { Select } from "@/components/Select";
import { Field } from "@/components/Field";
import { checkSignUp, MIN_PASSWORD, TERMS_VERSION, type FieldErrors, type SignUp } from "@/lib/account";
import { authClient, explain } from "@/lib/auth-client";
import type { Country } from "@/lib/countries";
import { focusFirst, Notice, PasswordField, TextField } from "./inputs";

const empty: SignUp = { firstName: "", lastName: "", email: "", country: "", phone: "", password: "", acceptTerms: false };

export function SignUpForm({ countries, next, test }: { countries: Country[]; next: string; test: boolean }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors<SignUp>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const set = <K extends keyof SignUp>(key: K, value: SignUp[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = checkSignUp(form);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) return focusFirst(found);
    setBusy(true);
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const { error } = await authClient.signUp.email({
      name: `${firstName} ${lastName}`, firstName, lastName,
      email: form.email.trim(), password: form.password, country: form.country, phone: form.phone.trim(),
      termsVersion: TERMS_VERSION,
      callbackURL: `/email-verified?next=${encodeURIComponent(next)}`,
    });
    setBusy(false);
    if (error) return setFailure(explain(error));
    setForm(empty);
    setSentTo(form.email.trim());
    window.scrollTo({ top: 0 });
  }

  if (sentTo)
    return (
      <div role="status">
        <h2 className="title-md">Check your email</h2>
        <p className="mt-3 text-lg">We sent a message to <strong className="font-medium break-words">{sentTo}</strong>. Open the link in it to finish. It works for 24 hours.</p>
        <p className="mt-3 text-muted">Nothing there? Look in your spam folder, or log in with your new password and we&apos;ll send another link.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {test && <Link href="/dev-inbox" className="btn">Open the test inbox</Link>}
          <Link href="/login" className="btn btn-light">Go to log in</Link>
        </div>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="firstName" label="First name" value={form.firstName} onValue={(v) => set("firstName", v)} error={errors.firstName} autoComplete="given-name" maxLength={80} required />
        <TextField id="lastName" label="Last name" value={form.lastName} onValue={(v) => set("lastName", v)} error={errors.lastName} autoComplete="family-name" maxLength={80} required />
      </div>
      <TextField id="email" label="Email" type="email" value={form.email} onValue={(v) => set("email", v)} error={errors.email} autoComplete="email" maxLength={200} required />
      <Field id="country" label="Country you live in" error={errors.country}>
        <Select id="country" label="Country you live in" placeholder="Choose your country" options={countries.map((c) => ({ value: c.code, label: c.name, tag: c.code }))} value={form.country} onChange={(v) => set("country", v)} invalid={!!errors.country} describedBy={errors.country && "country-error"} />
      </Field>
      <TextField id="phone" label="Phone (optional)" hint="With country code. We only use it about your orders." type="tel" value={form.phone} onValue={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" maxLength={20} />
      <PasswordField id="password" label="Password" hint={`At least ${MIN_PASSWORD} characters. A few unrelated words work well.`} value={form.password} onValue={(v) => set("password", v)} error={errors.password} autoComplete="new-password" maxLength={128} required />
      <div>
        <label className="flex cursor-pointer gap-3">
          <input id="acceptTerms" type="checkbox" className="mt-1 size-5 shrink-0 accent-ink" checked={form.acceptTerms} onChange={(e) => set("acceptTerms", e.target.checked)} aria-invalid={!!errors.acceptTerms} aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined} />
          <span>I agree to the <Link href="/legal/terms" target="_blank" className="link">terms</Link> and have read the <Link href="/legal/privacy" target="_blank" className="link">privacy page</Link>.</span>
        </label>
        {errors.acceptTerms && <p id="acceptTerms-error" className="mt-1.5 ml-8 font-medium text-error">{errors.acceptTerms}</p>}
      </div>
      <div role="alert">{failure && <Notice kind="error">{failure}</Notice>}</div>
      <button className="btn w-full" disabled={busy}>{busy ? "Creating your account…" : "Create account"}</button>
      <p className="text-center text-muted">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="link text-ink">Log in</Link></p>
    </form>
  );
}
