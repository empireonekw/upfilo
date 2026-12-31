"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Field } from "@/components/Field";

type Props = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string; error?: string; onValue: (v: string) => void };

const described = (id: string, hint?: string, error?: string) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

export function TextField({ id, label, hint, error, onValue, ...rest }: Props) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input id={id} name={id} className="field" aria-invalid={!!error} aria-describedby={described(id, hint, error)} onChange={(e) => onValue(e.target.value)} {...rest} />
    </Field>
  );
}

export function PasswordField({ id, label, hint, error, onValue, ...rest }: Props) {
  const [shown, setShown] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input id={id} name={id} type={shown ? "text" : "password"} className="field pr-20" aria-invalid={!!error} aria-describedby={described(id, hint, error)} onChange={(e) => onValue(e.target.value)} {...rest} />
        <button type="button" className="absolute inset-y-1 right-1 rounded-xl px-4 text-[15px] text-muted hover:text-ink" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
      </div>
    </Field>
  );
}

export function Notice({ kind, children }: { kind: "error" | "good"; children: React.ReactNode }) {
  return <p className={`rounded-2xl p-4 ${kind === "error" ? "bg-error text-white" : "bg-honey/45"}`}>{children}</p>;
}

/** Moves the cursor to the first field that needs fixing. */
export const focusFirst = (errors: object) => {
  const first = Object.entries(errors).find(([, v]) => v)?.[0];
  if (first) document.getElementById(first)?.focus();
};
