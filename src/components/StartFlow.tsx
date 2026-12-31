"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { entities, getEntity, type EntityId } from "@/lib/entities";
import { emptyOrder, errorsFor, industries, parseOrder, priceOrder, stepFields, validate, type Errors, type Order } from "@/lib/order";
import { extras, getPackage, packages, prices, renewals, usd } from "@/lib/packages";
import { getState, states } from "@/lib/states";
import { Field } from "./Field";
import { OwnersStep } from "./OwnersStep";
import { Select, type Option } from "./Select";

export type Account = Pick<Order, "firstName" | "lastName" | "email" | "phone" | "country">;

const KEY = "llc-order-draft";
const REVIEW = stepFields.length - 1;
const stateOptions = states.map((s) => ({ value: s.code, label: s.name, tag: s.code }));
const llcStateOptions = states.map((s) => ({ value: s.code, label: s.name, tag: s.code, note: usd(s.fee) }));
const subscribe = () => () => {};

type Props = { account: Account | null; countries: Option[]; draft: { step: number; order: Order } | null };

export function StartFlow(props: Props) {
  const params = useSearchParams();
  // The saved draft only exists in the browser, so render the form there.
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  if (!inBrowser) return <p className="wrap band text-lg">Loading your order…</p>;
  return <Flow key={params.toString()} params={params} {...props} />;
}

type Params = { get(k: string): string | null; toString(): string };

function initialOrder(params: Params, account: Account | null, saved: Order | null): Order {
  let draft = saved;
  try {
    draft ??= parseOrder(JSON.parse(sessionStorage.getItem(KEY) ?? "null"));
  } catch {
    // An unreadable draft is the same as no draft.
  }
  draft ??= emptyOrder;
  const entity = getEntity(params.get("entity")) ?? getEntity(draft.entity)!;
  return {
    ...draft,
    agreeDetails: false,
    agreeRenewal: false,
    entity: entity.id,
    designator: entity.designators.includes(draft.designator) ? draft.designator : entity.designators[0],
    owners: draft.owners.length ? draft.owners : emptyOrder.owners,
    firstName: draft.firstName || account?.firstName || "",
    lastName: draft.lastName || account?.lastName || "",
    email: draft.email || account?.email || "",
    phone: draft.phone || account?.phone || "",
    country: draft.country || account?.country || "",
    packageId: getPackage(params.get("package"))?.id ?? getPackage(draft.packageId)?.id ?? emptyOrder.packageId,
    state: getState(params.get("state"))?.code ?? getState(draft.state)?.code ?? emptyOrder.state,
    name: params.get("name")?.slice(0, 100) ?? draft.name,
  };
}

function Flow({ params, account, countries, draft }: Props & { params: Params }) {
  const [order, setOrder] = useState(() => initialOrder(params, account, draft?.order ?? null));
  const [step, setStep] = useState(draft?.step ?? 0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [done, setDone] = useState<{ reference: string; total: number } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);
  const price = priceOrder(order)!;
  const entity = getEntity(order.entity)!;
  const steps = ["Package", "Company", "Contact", entity.people[0].toUpperCase() + entity.people.slice(1), "Address", "Extras", "Review"];
  const headings = ["Choose your package", `Name your ${entity.short}`, "Who should we contact?", `Who are the ${entity.people}?`, "Which address should it use?", "Do you need anything else?", "Check your order"];

  // Move to the new heading after a step change, but not on first load.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    top.current?.scrollIntoView({ block: "start" });
    top.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  function set<K extends keyof Order>(key: K, value: Order[K]) {
    const next = { ...order, [key]: value };
    if (key === "entity") next.designator = getEntity(next.entity)!.designators[0];
    setOrder(next);
    // Changing one owner can fix a message about all of them, so clear the group.
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k.split(".")[0] !== key)));
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Private windows can refuse storage. The form still works.
    }
  }

  function go(to: number) {
    // Signed-in customers can carry on later, on any device.
    if (account) void fetch("/api/draft", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: to, order }) }).catch(() => {});
    setStep(to);
    setErrors({});
    setFailure("");
  }

  function show(found: Errors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    document.getElementById(first)?.focus();
  }

  async function submit() {
    setSending(true);
    setFailure("");
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
      const data = await res.json();
      if (res.ok) {
        sessionStorage.removeItem(KEY);
        setDone(data);
        requestAnimationFrame(() => window.scrollTo(0, 0));
      } else setFailure(data.message ?? "The order didn't go through. Try again.");
    } catch {
      setFailure("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function next() {
    const all = validate(order);
    const here = errorsFor(all, step);
    if (Object.keys(here).length) return show(here);
    if (step < REVIEW) return go(step + 1);
    const broken = stepFields.findIndex((_, i) => Object.keys(errorsFor(all, i)).length);
    if (broken >= 0) {
      go(broken);
      return setErrors(errorsFor(all, broken));
    }
    void submit();
  }

  const input = (key: "name" | "backupName" | "backupName2" | "firstName" | "lastName" | "email" | "phone" | "street" | "city" | "region" | "postal", props: React.InputHTMLAttributes<HTMLInputElement> & { hint?: boolean } = {}) => {
    const { hint, ...rest } = props;
    const described = [hint && `${key}-hint`, errors[key] && `${key}-error`].filter(Boolean).join(" ");
    return <input id={key} name={key} className="field" value={order[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={!!errors[key]} aria-describedby={described || undefined} {...rest} />;
  };

  if (done)
    return (
      <section className="wrap band">
        <div className="glow rounded-[32px] p-8 sm:p-14">
          <h1 className="title-lg max-w-[18ch]">Test order saved</h1>
          <p className="mt-5 max-w-xl text-lg">Reference <strong>{done.reference}</strong>, total {usd(done.total)}{price.feeKnown ? "" : " plus the state fee"}. This site is in test mode, so you haven&apos;t been charged and nothing was filed.</p>
          {account ? (
            <>
              <h2 className="title-md mt-9">What happens next</h2>
              <ol className="mt-3 max-w-xl list-decimal space-y-1.5 pl-5 text-lg"><li>Upload photo ID for each person in Documents.</li><li>We check the name and your details, and ask if anything is unclear.</li><li>Follow each step on the order page.</li></ol>
              <Link href={`/account/orders/${done.reference}`} className="btn mt-8">Follow this order</Link>
            </>
          ) : (
            <>
              <p className="mt-4 max-w-xl text-lg">Create an account with <strong className="break-words">{order.email}</strong> to follow the order and upload ID. It appears there once you confirm that email address.</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link href="/signup" className="btn">Create an account</Link><Link href="/track" className="btn btn-light">Track without one</Link></div>
            </>
          )}
        </div>
      </section>
    );

  const loginLink = `/login?next=${encodeURIComponent(`/start?${params.toString()}`)}`;
  const fullName = `${order.name.trim()} ${order.designator}`;

  return (
    <div ref={top} className="scroll-mt-[80px]">
      <div>
        <ol className="wrap flex gap-2 py-5" aria-label="Order steps">
          {steps.map((s, i) => (
            <li key={s} className="flex-1" aria-current={i === step ? "step" : undefined}>
              <span className={`block h-[3px] rounded-full ${i <= step ? "bg-ink" : "bg-[#c9cec9]"}`} />
              <span className={`mt-1.5 block text-[15px] max-sm:sr-only ${i === step ? "" : "text-muted"}`}>{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_360px] lg:gap-16 lg:py-14">
        <form noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
          <h1 tabIndex={-1} className="text-4xl font-medium tracking-[-.03em] outline-none sm:text-5xl">{headings[step]}</h1>
          <div key={step} className="step-in mt-8 space-y-6">
            {step === 0 && (
              <>
                <fieldset>
                  <legend className="font-medium">Business type</legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {entities.map((t) => (
                      <label key={t.id} className="flex cursor-pointer gap-3.5 rounded-[20px] bg-white/55 p-4.5 shadow-[inset_0_0_0_1px_#fff] has-checked:bg-white has-checked:shadow-[inset_0_0_0_1.5px_#0d0f0e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#1d6fb8]">
                        <input type="radio" name="entity" value={t.id} checked={order.entity === t.id} onChange={() => set("entity", t.id as EntityId)} className="mt-1 size-5 shrink-0 accent-ink" />
                        <span><span className="block text-lg font-medium">{t.name}</span><span className="block text-[15px] text-muted">{t.summary}</span></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <Field id="state" label="State" hint={price.feeKnown ? "Where the company will be registered, with its estimated filing fee" : "Where the company will be registered. We confirm the filing fee for this business type before you pay."} error={errors.state}>
                  <Select id="state" label="State" options={price.feeKnown ? llcStateOptions : stateOptions} value={order.state} onChange={(v) => set("state", v)} describedBy="state-hint" />
                </Field>
                <fieldset>
                  <legend className="font-medium">Package</legend>
                  <div className="mt-2 space-y-3">
                    {packages.map((p) => (
                      <label key={p.id} className="flex cursor-pointer gap-4 rounded-[20px] bg-white/55 p-5 shadow-[inset_0_0_0_1px_#fff] has-checked:bg-white has-checked:shadow-[inset_0_0_0_1.5px_#0d0f0e,0_14px_34px_-14px_rgb(13_15_14/.2)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#1d6fb8]">
                        <input type="radio" name="packageId" value={p.id} checked={order.packageId === p.id} onChange={() => set("packageId", p.id)} className="mt-1.5 size-5 accent-ink" />
                        <span className="min-w-0 flex-1">
                          <span className="flex justify-between gap-4 text-xl font-medium"><span>{p.name}</span><span>{usd(p.price)}</span></span>
                          <span className="block">{p.summary} About {p.days} business days.</span>
                          <span className="mt-1 block text-[15px]">{p.highlights.join(" · ")}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
            {step === 1 && (
              <>
                <div className="grid gap-6 sm:grid-cols-[1.6fr_1fr]">
                  <Field id="name" label="Company name" error={errors.name}>{input("name", { maxLength: 100, autoComplete: "organization" })}</Field>
                  <Field id="designator" label="Ending" error={errors.designator}>
                    <Select id="designator" label="Ending" options={entity.designators.map((d) => ({ value: d, label: d }))} value={order.designator} onChange={(v) => set("designator", v)} />
                  </Field>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field id="backupName" label="Second choice (optional)" hint="Used only if the first is taken" error={errors.backupName}>{input("backupName", { maxLength: 100, hint: true })}</Field>
                  <Field id="backupName2" label="Third choice (optional)" hint="Used only if both are taken" error={errors.backupName2}>{input("backupName2", { maxLength: 100, hint: true })}</Field>
                </div>
                <Field id="industry" label="Type of business" error={errors.industry}>
                  <Select id="industry" label="Type of business" options={industries.map((v) => ({ value: v, label: v }))} value={order.industry} onChange={(v) => set("industry", v)} invalid={!!errors.industry} />
                </Field>
                <Field id="purpose" label="What will the company do?" hint="For example: sells handmade furniture online" error={errors.purpose}>
                  <textarea id="purpose" className="field min-h-28" maxLength={300} value={order.purpose} onChange={(e) => set("purpose", e.target.value)} aria-invalid={!!errors.purpose} aria-describedby={`purpose-hint${errors.purpose ? " purpose-error" : ""}`} />
                </Field>
              </>
            )}
            {step === 2 && (
              <>
                {!account && <p className="card p-5">Have an account? <Link href={loginLink} className="link">Log in</Link> and this order is saved to it. Your answers stay here.</p>}
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field id="firstName" label="First name" error={errors.firstName}>{input("firstName", { autoComplete: "given-name" })}</Field>
                  <Field id="lastName" label="Last name" error={errors.lastName}>{input("lastName", { autoComplete: "family-name" })}</Field>
                  <Field id="email" label="Email" error={errors.email}>{input("email", { type: "email", autoComplete: "email" })}</Field>
                  <Field id="phone" label="Phone, with country code" error={errors.phone}>{input("phone", { type: "tel", autoComplete: "tel" })}</Field>
                  <Field id="country" label="Country you live in" error={errors.country}>
                    <Select id="country" label="Country you live in" options={countries} value={order.country} onChange={(v) => set("country", v)} invalid={!!errors.country} />
                  </Field>
                </div>
              </>
            )}
            {step === 3 && <OwnersStep order={order} entity={entity} errors={errors} countries={countries} onChange={(v) => set("owners", v)} />}
            {step === 4 && (
              <>
                <fieldset className="space-y-3">
                  <legend className="sr-only">Business address</legend>
                  {([
                    ["ours", "Use the address in my package", `${price.pkg.addressRenewal === prices.sharedAddressYear ? "A shared" : "Your own"} US mailing address, free for the first year.`],
                    ["own", "Use my own address", "A street address, not a PO box. States usually publish it, and some want one inside the US."],
                  ] as const).map(([v, title, note]) => (
                    <label key={v} className="flex cursor-pointer gap-4 rounded-[20px] bg-white/55 p-5 shadow-[inset_0_0_0_1px_#fff] has-checked:bg-white has-checked:shadow-[inset_0_0_0_1.5px_#0d0f0e] has-focus-visible:outline-3 has-focus-visible:outline-[#1d6fb8]">
                      <input type="radio" name="addressChoice" value={v} checked={order.addressChoice === v} onChange={() => set("addressChoice", v)} className="mt-1 size-5 shrink-0 accent-ink" />
                      <span><span className="block text-xl font-medium">{title}</span>{note}</span>
                    </label>
                  ))}
                </fieldset>
                {order.addressChoice === "own" && (
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2"><Field id="street" label="Street address" error={errors.street}>{input("street", { autoComplete: "street-address", maxLength: 150 })}</Field></div>
                    <Field id="city" label="City" error={errors.city}>{input("city", { autoComplete: "address-level2" })}</Field>
                    <Field id="region" label="State or region (optional)" error={errors.region}>{input("region", { autoComplete: "address-level1" })}</Field>
                    <Field id="postal" label="Postal code (optional)" error={errors.postal}>{input("postal", { autoComplete: "postal-code", maxLength: 20 })}</Field>
                    <Field id="addressCountry" label="Country" error={errors.addressCountry}>
                      <Select id="addressCountry" label="Country" options={countries} value={order.addressCountry} onChange={(v) => set("addressCountry", v)} invalid={!!errors.addressCountry} />
                    </Field>
                  </div>
                )}
              </>
            )}
            {step === 5 && (
              <>
                {extras.map((x) => {
                  const included = x.includedIn.includes(order.packageId);
                  return (
                    <label key={x.id} className={`flex gap-4 rounded-[20px] p-5 shadow-[inset_0_0_0_1px_#fff] has-focus-visible:outline-3 has-focus-visible:outline-[#1d6fb8] ${included ? "bg-white/30" : "cursor-pointer bg-white/55 has-checked:bg-white has-checked:shadow-[inset_0_0_0_1.5px_#0d0f0e]"}`}>
                      <input type="checkbox" className="mt-1.5 size-5 accent-ink" disabled={included} checked={included || order.extras.includes(x.id)} onChange={(e) => set("extras", e.target.checked ? [...order.extras, x.id] : order.extras.filter((i) => i !== x.id))} />
                      <span className="flex-1"><span className="flex justify-between gap-4 text-xl font-medium"><span>{x.name}</span><span>{included ? "Included" : usd(x.price)}</span></span>{x.detail}</span>
                    </label>
                  );
                })}
                <p className="text-muted">Not sure? Leave these off. You can add them later.</p>
              </>
            )}
            {step === REVIEW && (
              <>
                {[
                  { at: 0, title: "Package", rows: [["Type", entity.name], ["Package", price.pkg.name], ["State", price.state.name]] },
                  { at: 1, title: "Company", rows: [["Name", fullName], ["Other names", [order.backupName, order.backupName2].filter(Boolean).join(", ") || "None"], ["Business", order.industry], ["Activity", order.purpose]] },
                  { at: 2, title: "Contact", rows: [["Name", `${order.firstName} ${order.lastName}`], ["Email", order.email], ["Phone", order.phone], ["Country", order.country]] },
                  { at: 3, title: steps[3], rows: order.owners.map((p, i) => [`${entity.person} ${i + 1}`, `${p.firstName} ${p.lastName}, ${p.country}${entity.hasShares ? `, ${p.percent}%` : ""}`]) },
                  { at: 4, title: "Address", rows: [["Address", order.addressChoice === "ours" ? "The one in my package" : [order.street, order.city, order.region, order.postal, order.addressCountry].filter(Boolean).join(", ")]] },
                ].map((b) => (
                  <section key={b.title} className="card p-6">
                    <div className="flex items-center justify-between"><h2 className="title-md">{b.title}</h2><button type="button" className="link px-2 py-2" onClick={() => go(b.at)} aria-label={`Edit ${b.title.toLowerCase()}`}>Edit</button></div>
                    <dl className="mt-2">{b.rows.map(([k, v]) => <div key={k} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 py-1.5"><dt className="text-muted">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl>
                  </section>
                ))}
                <div className="card space-y-4 p-6">
                  {([
                    ["agreeDetails", "These details are correct, and I can act for everyone named in it."],
                    ["agreeRenewal", `I have seen that after the first year the agent (${usd(renewals.agent)}), address (${usd(price.pkg.addressRenewal)}) and service fee (${usd(renewals.service)}) cost ${usd(price.yearly)} a year, plus any state fee${order.packageId === "essential" ? "" : " and phone renewal"}.`],
                  ] as const).map(([k, text]) => (
                    <div key={k}>
                      <label className="flex cursor-pointer gap-3"><input id={k} type="checkbox" className="mt-1 size-5 shrink-0 accent-ink" checked={order[k]} onChange={(e) => set(k, e.target.checked)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-error` : undefined} />{text}</label>
                      {errors[k] && <p id={`${k}-error`} className="mt-1 ml-8 font-medium text-error">{errors[k]}</p>}
                    </div>
                  ))}
                </div>
                <p>Test mode: this button takes no payment and files nothing.</p>
              </>
            )}
          </div>
          <div role="alert">{failure && <p className="mt-6 rounded-2xl bg-error p-4 font-medium text-white">{failure}</p>}</div>
          <div className="mt-10 flex flex-wrap-reverse gap-3">
            {step > 0 && <button type="button" className="btn btn-light" onClick={() => go(step - 1)}>Back</button>}
            <button className="btn flex-1 sm:flex-none sm:px-12" disabled={sending}>{step === REVIEW ? (sending ? "Saving…" : "Place test order") : "Continue"}</button>
          </div>
        </form>

        <aside aria-label="Order summary" className="night self-start rounded-3xl p-7 lg:sticky lg:top-24">
          <h2 className="title-md break-words">{order.name.trim() ? fullName : "Your order"}</h2>
          <dl className="mt-5 space-y-3">{price.lines.map((l) => <div key={l.label} className="flex justify-between gap-4"><dt>{l.label}</dt><dd className="text-right font-medium tabular-nums">{l.amount === null ? "To confirm" : usd(l.amount)}</dd></div>)}</dl>
          <div className="mt-5 flex items-baseline justify-between border-t border-white/25 pt-5"><span className="font-medium">Total today</span><span className="text-5xl tracking-[-.04em]" aria-live="polite">{usd(price.total)}</span></div>{!price.feeKnown && <p className="mt-2 text-right text-[15px] text-honey">plus the state fee</p>}
          <p className="mt-5 text-[15px] text-white/75">From year two: {usd(price.yearly)} a year, plus any state fee{order.packageId === "essential" ? "" : " and phone renewal"}. {price.feeKnown ? "The state fee is an estimate until we file." : "We tell you the state fee before you pay anything."}</p>
          {account && <p className="mt-3 text-[15px] text-white/75">Saved to your account at each step.</p>}
        </aside>
      </div>
    </div>
  );
}
