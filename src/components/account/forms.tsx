"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { CatalogField } from "@/lib/catalog";
import { entities } from "@/lib/entities";
import { states } from "@/lib/states";
import { customerKinds, staffKinds, statusInfo } from "@/lib/status";
import type { Company } from "@/server/records";
import { focusFirst, Notice, TextField } from "../auth/inputs";
import { Field } from "../Field";
import { Select } from "../Select";

type Errors = Record<string, string | undefined>;
type Reply = { message?: string; errors?: Errors; reference?: string };
const stateOptions = states.map((s) => ({ value: s.code, label: s.name, tag: s.code }));
const options = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

/** Sends a form and keeps track of its errors and result. */
function useSend(url: string) {
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<{ kind: "error" | "good"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function send(body: FormData | object, good?: string): Promise<Reply | null> {
    setBusy(true);
    setResult(null);
    setErrors({});
    try {
      const form = body instanceof FormData;
      const res = await fetch(url, { method: "POST", body: form ? body : JSON.stringify(body), headers: form ? undefined : { "Content-Type": "application/json" } });
      const data: Reply = await res.json();
      if (res.ok) {
        const text = data.message ?? good;
        if (text) setResult({ kind: "good", text });
        return data;
      }
      if (data.errors) {
        setErrors(data.errors);
        focusFirst(data.errors);
      } else setResult({ kind: "error", text: data.message ?? "That didn't work. Try again." });
    } catch {
      setResult({ kind: "error", text: "We couldn't reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
    return null;
  }
  const note = <div role="status">{result && <Notice kind={result.kind}>{result.text}</Notice>}</div>;
  return { errors, busy, send, note };
}

function Area({ id, label, hint, value, onValue, error }: { id: string; label: string; hint?: string; value: string; onValue: (v: string) => void; error?: string }) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea id={id} className="field min-h-28" maxLength={1500} value={value} onChange={(e) => onValue(e.target.value)} aria-invalid={!!error} aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined} />
    </Field>
  );
}

type Mini = Pick<Company, "id" | "name" | "state">;
const companyOptions = (list: Mini[]) => list.map((c) => ({ value: c.id, label: c.name, tag: c.state }));

export function ServiceForm({ slug, fields, companies, initial, priced }: { slug: string; fields: CatalogField[]; companies: Mini[]; initial?: string; priced: boolean }) {
  const router = useRouter();
  const [company, setCompany] = useState(initial ?? (companies.length > 1 ? "" : companies[0]?.id ?? "new"));
  const [outside, setOutside] = useState({ companyName: "", companyEntity: "llc", companyState: "" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { errors, busy, send, note } = useSend("/api/requests");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const done = await send({ service: slug, company, ...outside, answers });
    if (done?.reference) router.push(`/account/orders/${done.reference}`);
  }
  return (
    <form noValidate onSubmit={submit} className="card space-y-6 p-6 sm:p-8">
      <Field id="company" label="Which company is this for?" error={errors.company}>
        <Select id="company" label="Company" options={[...companyOptions(companies), { value: "new", label: "A company formed somewhere else" }]} value={company} onChange={setCompany} invalid={!!errors.company} />
      </Field>
      {company === "new" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2"><TextField id="companyName" label="Legal name, with its ending" value={outside.companyName} onValue={(v) => setOutside({ ...outside, companyName: v })} error={errors.companyName} maxLength={120} /></div>
          <Field id="companyEntity" label="Business type" error={errors.companyEntity}><Select id="companyEntity" label="Business type" options={entities.map((t) => ({ value: t.id, label: t.name }))} value={outside.companyEntity} onChange={(v) => setOutside({ ...outside, companyEntity: v })} /></Field>
          <Field id="companyState" label="State it was formed in" error={errors.companyState}><Select id="companyState" label="State" options={stateOptions} value={outside.companyState} onChange={(v) => setOutside({ ...outside, companyState: v })} invalid={!!errors.companyState} /></Field>
        </div>
      )}
      {fields.map((f) => {
        const label = `${f.label}${f.optional ? " (optional)" : ""}`;
        const common = { value: answers[f.id] ?? "", error: errors[f.id] };
        const set = (v: string) => setAnswers({ ...answers, [f.id]: v });
        if (f.type === "textarea") return <Area key={f.id} id={f.id} label={label} hint={f.hint} onValue={set} {...common} />;
        if (f.type === "state" || f.type === "select")
          return <Field key={f.id} id={f.id} label={label} hint={f.hint} error={common.error}><Select id={f.id} label={f.label} options={f.type === "state" ? stateOptions : f.options!.map((o) => ({ value: o, label: o }))} value={common.value} onChange={set} invalid={!!common.error} describedBy={f.hint && `${f.id}-hint`} /></Field>;
        return <TextField key={f.id} id={f.id} label={label} hint={f.hint} onValue={set} maxLength={300} {...common} />;
      })}
      {note}
      <button className="btn" disabled={busy}>{busy ? "Sending…" : priced ? "Place test order" : "Ask for a price"}</button>
      <p className="text-[15px] text-muted">Test mode: nothing is charged or filed.</p>
    </form>
  );
}

function FileField({ error, optional, word }: { error?: string; optional?: boolean; word?: boolean }) {
  return (
    <Field id="file" label={optional ? "Scan (optional)" : "File"} hint={`PDF, JPG or PNG${word ? " or Word" : ""}, up to 10 MB`} error={error}>
      <input id="file" name="file" type="file" accept={`.pdf,.jpg,.jpeg,.png${word ? ",.docx" : ""}`} className="field file:mr-4 file:cursor-pointer file:rounded-lg file:bg-ground file:px-3 file:py-1" aria-invalid={!!error} aria-describedby={`file-hint${error ? " file-error" : ""}`} />
    </Field>
  );
}

/** Used by customers for their own files, and by staff for finished documents and templates. */
export function UploadForm({ as = "customer", companies, initial, kind: firstKind }: { as?: "customer" | "staff" | "template"; companies: Mini[]; initial?: string; kind?: string }) {
  const router = useRouter();
  const [company, setCompany] = useState(initial ?? companies[0]?.id ?? "");
  const [kind, setKind] = useState(firstKind ?? "");
  const { errors, busy, send, note } = useSend("/api/documents");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("company", company);
    data.set("kind", kind);
    data.set("as", as);
    if (await send(data, "File saved.")) {
      form.reset();
      router.refresh();
    }
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {as === "customer" && companies.length > 1 && <Field id="company" label="Company" error={errors.company}><Select id="company" label="Company" options={companyOptions(companies)} value={company} onChange={setCompany} /></Field>}
      {as !== "template" && <Field id="kind" label="What is it?" error={errors.kind}><Select id="kind" label="What is it" options={options(as === "staff" ? staffKinds : customerKinds)} value={kind} onChange={setKind} invalid={!!errors.kind} /></Field>}
      <FileField error={errors.file} word={as !== "customer"} />
      {note}
      <button className="btn" disabled={busy}>{busy ? "Uploading…" : "Upload file"}</button>
    </form>
  );
}

export function RemoveFile({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [state, setState] = useState<"" | "busy" | "failed">("");
  if (!asking) return <button type="button" className="link px-2 py-2" aria-label={`Remove ${name}`} onClick={() => setAsking(true)}>Remove</button>;
  return (
    <span className="flex items-center gap-3" role="group" aria-label={`Remove ${name} for good?`}>
      <button type="button" autoFocus className="link px-2 py-2 text-error" disabled={state === "busy"} onClick={async () => {
        setState("busy");
        const res = await fetch(`/api/documents/${id}`, { method: "DELETE" }).catch(() => null);
        if (res?.ok) router.refresh();
        else setState("failed");
      }}>{state === "failed" ? "Try again" : "Remove for good"}</button>
      <button type="button" className="link px-2 py-2" onClick={() => setAsking(false)}>Keep</button>
    </span>
  );
}

export function DiscardDraft() {
  const router = useRouter();
  return <button type="button" className="link px-2 py-2" onClick={async () => { if ((await fetch("/api/draft", { method: "DELETE" }).catch(() => null))?.ok) router.refresh(); }}>Discard</button>;
}

/** Runs in the browser, so a preloaded page never marks a letter as read. */
export function MarkRead({ id }: { id: string }) {
  const router = useRouter();
  useEffect(() => {
    fetch(`/api/mail/${id}`, { method: "POST" }).then((r) => r.ok && router.refresh()).catch(() => {});
  }, [id, router]);
  return null;
}

export function PrintButton({ children }: { children: ReactNode }) {
  return <button type="button" className="btn btn-light print:hidden" onClick={() => window.print()}>{children}</button>;
}

export function TrackForm() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [found, setFound] = useState<{ reference: string; title: string; events: { createdAt: string; label: string }[] } | null>(null);
  const { busy, send, note } = useSend("/api/track");
  const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
  return (
    <>
      <form noValidate className="card space-y-5 p-6 sm:p-8" onSubmit={async (e) => { e.preventDefault(); setFound(null); setFound((await send({ reference, email })) as typeof found); }}>
        <TextField id="reference" label="Order reference" hint="It starts with TEST-" value={reference} onValue={setReference} autoComplete="off" maxLength={40} />
        <TextField id="email" label="Email used for the order" type="email" value={email} onValue={setEmail} autoComplete="email" />
        {note}
        <button className="btn" disabled={busy}>{busy ? "Looking…" : "Find my order"}</button>
      </form>
      {found && (
        <section className="card mt-3.5 p-6 sm:p-8" aria-live="polite">
          <h2 className="title-md">{found.title}: {found.events[0].label.toLowerCase()}</h2>
          <p className="text-muted">{found.reference}</p>
          <ul className="mt-4 space-y-2">{found.events.map((e, i) => <li key={i} className="flex justify-between gap-4 rounded-xl bg-ground px-4 py-3"><span>{e.label}</span><span className="text-muted">{day.format(new Date(e.createdAt))}</span></li>)}</ul>
          <p className="mt-5"><Link href="/account" className="link">Log in for documents and details</Link></p>
        </section>
      )}
    </>
  );
}

/* Staff area */

export function StatusForm({ reference, status, total }: { reference: string; status: string; total: number }) {
  const router = useRouter();
  const [f, setF] = useState({ status, note: "", total: String(total) });
  const { errors, busy, send, note } = useSend(`/api/admin/orders/${reference}`);
  return (
    <form noValidate className="space-y-5" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "status", ...f })) { setF({ ...f, note: "" }); router.refresh(); } }}>
      <Field id="status" label="Status" error={errors.status}><Select id="status" label="Status" options={Object.entries(statusInfo).map(([value, s]) => ({ value, label: s.label }))} value={f.status} onChange={(v) => setF({ ...f, status: v })} /></Field>
      <TextField id="total" label="Order total in dollars" hint="Enter your price here for a quote" inputMode="decimal" value={f.total} onValue={(v) => setF({ ...f, total: v })} error={errors.total} />
      <Area id="note" label="Note to the customer" hint="Shown on the order and sent by email" value={f.note} onValue={(v) => setF({ ...f, note: v })} error={errors.note} />
      {note}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save and email customer"}</button>
    </form>
  );
}

export function CompanyForm({ reference, company: c }: { reference: string; company: Company }) {
  const router = useRouter();
  const [f, setF] = useState({ name: c.name, companyStatus: c.status as string, formedOn: c.formedOn ?? "", stateId: c.stateId ?? "", ein: c.ein ?? "", address: c.address ?? "", agentName: c.agentName ?? "", agentAddress: c.agentAddress ?? "", agentRenews: c.agentRenews ?? "" });
  const { errors, busy, send, note } = useSend(`/api/admin/orders/${reference}`);
  const text = (id: keyof typeof f, label: string, type = "text") => <TextField id={id} label={label} type={type} value={f[id]} onValue={(v) => setF({ ...f, [id]: v })} error={errors[id]} />;
  return (
    <form noValidate className="space-y-5" onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "company", ...f })) router.refresh(); }}>
      {text("name", "Legal name")}
      <Field id="companyStatus" label="Company status"><Select id="companyStatus" label="Company status" options={options({ forming: "Being formed", active: "Active", closed: "Closed" })} value={f.companyStatus} onChange={(v) => setF({ ...f, companyStatus: v })} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">{text("formedOn", "Formed on", "date")}{text("stateId", "State file number")}{text("ein", "EIN")}{text("agentRenews", "Agent renews on", "date")}</div>
      {text("address", "Company address")}
      {text("agentName", "Registered agent")}
      {text("agentAddress", "Agent address")}
      {note}
      <button className="btn btn-light" disabled={busy}>{busy ? "Saving…" : "Save company"}</button>
    </form>
  );
}

export function MailForm({ company }: { company: string }) {
  const router = useRouter();
  const { errors, busy, send, note } = useSend("/api/admin/mail");
  const plain = (id: string, label: string, type = "text") => <Field id={id} label={label} error={errors[id]}><input id={id} name={id} type={type} className="field" aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-error` : undefined} /></Field>;
  return (
    <form noValidate className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const data = new FormData(form);
      data.set("company", company);
      if (await send(data)) { form.reset(); router.refresh(); }
    }}>
      {plain("subject", "Subject")}
      <div className="grid gap-5 sm:grid-cols-2">{plain("sender", "From")}{plain("receivedOn", "Received on", "date")}</div>
      {plain("note", "Note to the customer (optional)")}
      <FileField error={errors.file} optional />
      {note}
      <button className="btn btn-light" disabled={busy}>{busy ? "Sending…" : "Add to mailbox"}</button>
    </form>
  );
}
