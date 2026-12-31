"use client";

import type { Entity } from "@/lib/entities";
import { emptyOwner, MAX_OWNERS, type Errors, type Order, type Owner } from "@/lib/order";
import { TextField } from "./auth/inputs";
import { Field } from "./Field";
import { Select, type Option } from "./Select";

export function OwnersStep({ order, entity, errors, countries, onChange }: { order: Order; entity: Entity; errors: Errors; countries: Option[]; onChange: (owners: Owner[]) => void }) {
  const { owners } = order;
  const edit = (i: number, change: Partial<Owner>) => onChange(owners.map((p, n) => (n === i ? { ...p, ...change } : p)));
  const sum = Math.round(owners.reduce((n, p) => n + (Number(p.percent) || 0), 0) * 100) / 100;

  return (
    <>
      <p className="max-w-xl text-muted">{entity.hasShares ? `List everyone who will own part of the company, with their share. Most states and banks ask for this.` : `List the people who will run the nonprofit. Many states ask for at least three.`}</p>
      {owners.map((p, i) => {
        const id = (k: keyof Owner) => `owners.${i}.${k}`;
        const text = (k: keyof Owner, label: string, more: { hint?: string; autoComplete?: string; inputMode?: "decimal"; maxLength?: number } = {}) => (
          <TextField id={id(k)} label={label} value={p[k]} onValue={(v) => edit(i, { [k]: v })} error={errors[id(k)]} maxLength={100} {...more} />
        );
        return (
          <fieldset key={i} className="card p-5 sm:p-7">
            <legend className="sr-only">{entity.person} {i + 1}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="title-md" aria-hidden>{entity.person} {i + 1}</p>
              <span className="flex gap-4">
                {i === 0 && <button type="button" className="link py-1.5" onClick={() => edit(0, { firstName: order.firstName, lastName: order.lastName, country: order.country })}>Use my contact details</button>}
                {owners.length > 1 && <button type="button" className="link py-1.5" aria-label={`Remove ${entity.person.toLowerCase()} ${i + 1}`} onClick={() => onChange(owners.filter((_, n) => n !== i))}>Remove</button>}
              </span>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {text("firstName", "First name")}
              {text("lastName", "Last name")}
              <Field id={id("usPerson")} label="US citizen or US tax resident?" error={errors[id("usPerson")]}>
                <Select id={id("usPerson")} label="US citizen or US tax resident" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} value={p.usPerson} onChange={(v) => edit(i, { usPerson: v as "yes" | "no" })} invalid={!!errors[id("usPerson")]} />
              </Field>
              {entity.hasShares && text("percent", "Share of the company (%)", { inputMode: "decimal", maxLength: 6 })}
              <div className="sm:col-span-2">{text("street", "Home street address", { maxLength: 150 })}</div>
              {text("city", "City")}
              {text("region", "State or region (optional)")}
              {text("postal", "Postal code (optional)", { maxLength: 20 })}
              <Field id={id("country")} label="Country" error={errors[id("country")]}>
                <Select id={id("country")} label="Country" options={countries} value={p.country} onChange={(v) => edit(i, { country: v })} invalid={!!errors[id("country")]} />
              </Field>
            </div>
          </fieldset>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button type="button" id="owners" className="btn btn-light" disabled={owners.length >= MAX_OWNERS} onClick={() => onChange([...owners, { ...emptyOwner, percent: entity.hasShares && sum < 100 ? String(Math.round((100 - sum) * 100) / 100) : "" }])}>Add {entity.person.toLowerCase() === "owner" ? "an owner" : `a ${entity.person.toLowerCase()}`}</button>
        {entity.hasShares && <p className={Math.abs(sum - 100) < 0.011 ? "text-muted" : ""} aria-live="polite">Shares add up to <strong className="font-medium">{sum}%</strong></p>}
      </div>
      {errors.owners && <p role="alert" className="font-medium text-error">{errors.owners}</p>}
      <p className="rounded-[20px] bg-honey/45 p-5">Please don&apos;t type a Social Security or passport number anywhere on this form. You upload ID later, from your account.</p>
    </>
  );
}
