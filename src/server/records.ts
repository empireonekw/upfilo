import "server-only";
import { randomBytes } from "node:crypto";
import { nextDeadline } from "@/lib/compliance";
import type { EntityId } from "@/lib/entities";
import { parseOrder, type Order } from "@/lib/order";
import { statusInfo, type Status } from "@/lib/status";
import { niceDate } from "@/lib/dates";
import { getDb, inTransaction } from "./db";

type Row = Record<string, unknown>;
const now = () => new Date().toISOString();
const maybe = (v: unknown) => (v === null || v === undefined || v === "" ? null : String(v));
export const newId = (prefix: string) => `${prefix}_${randomBytes(9).toString("hex")}`;
export const newReference = () => `TEST-${randomBytes(5).toString("hex").toUpperCase()}`;

/* Companies */

export type Company = {
  id: string; userId: string | null; createdAt: string; name: string; entity: EntityId; state: string; formedHere: boolean;
  status: "forming" | "active" | "closed"; formedOn: string | null; stateId: string | null; ein: string | null; address: string | null;
  agentName: string | null; agentAddress: string | null; agentRenews: string | null;
};
const toCompany = (r: Row): Company => ({
  id: String(r.id), userId: maybe(r.user_id), createdAt: String(r.created_at), name: String(r.name), entity: r.entity as EntityId, state: String(r.state),
  formedHere: Boolean(r.formed_here), status: r.status as Company["status"], formedOn: maybe(r.formed_on), stateId: maybe(r.state_id), ein: maybe(r.ein),
  address: maybe(r.address), agentName: maybe(r.agent_name), agentAddress: maybe(r.agent_address), agentRenews: maybe(r.agent_renews),
});

export const companiesFor = (userId: string) => getDb().prepare("SELECT * FROM companies WHERE user_id = ? ORDER BY created_at DESC").all(userId).map(toCompany);
export function companyById(id: string) {
  const r = getDb().prepare("SELECT * FROM companies WHERE id = ?").get(id);
  return r ? toCompany(r) : null;
}
/** Null unless the company belongs to this person. */
export function ownCompany(userId: string, id: string) {
  const c = companyById(id);
  return c && c.userId === userId ? c : null;
}
export function addCompany(c: { userId: string | null; name: string; entity: EntityId; state: string; formedHere: boolean }) {
  const id = newId("co");
  getDb().prepare("INSERT INTO companies (id, user_id, created_at, name, entity, state, formed_here, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, c.userId, now(), c.name, c.entity, c.state, c.formedHere ? 1 : 0, c.formedHere ? "forming" : "active");
  return id;
}
export type CompanyFacts = Pick<Company, "name" | "status" | "formedOn" | "stateId" | "ein" | "address" | "agentName" | "agentAddress" | "agentRenews">;
export function updateCompany(id: string, f: CompanyFacts) {
  getDb().prepare("UPDATE companies SET name = ?, status = ?, formed_on = ?, state_id = ?, ein = ?, address = ?, agent_name = ?, agent_address = ?, agent_renews = ? WHERE id = ?")
    .run(f.name, f.status, f.formedOn, f.stateId, f.ein, f.address, f.agentName, f.agentAddress, f.agentRenews, id);
}

/** Orders placed before signing up join the account once its email address is confirmed. */
export function adoptOrders(userId: string, email: string) {
  const db = getDb();
  const found = db.prepare("SELECT reference, company_id FROM orders WHERE user_id IS NULL AND kind = 'formation' AND lower(json_extract(data, '$.email')) = lower(?)").all(email);
  if (!found.length) return;
  inTransaction(() => {
    for (const r of found) {
      db.prepare("UPDATE orders SET user_id = ? WHERE reference = ?").run(userId, String(r.reference));
      db.prepare("UPDATE companies SET user_id = ? WHERE id = ? AND user_id IS NULL").run(userId, String(r.company_id));
    }
  });
}

/* Orders */

export type ServiceAnswers = { name: string; answers: { label: string; value: string }[] };
export type SavedOrder = { reference: string; userId: string | null; companyId: string; companyName: string; state: string; createdAt: string; total: number; status: Status } & (
  | { kind: "formation"; order: Order; service?: undefined }
  | { kind: string; order?: undefined; service: ServiceAnswers }
);
const ORDER_SQL = "SELECT o.*, c.name AS company_name, c.state AS company_state FROM orders o JOIN companies c ON c.id = o.company_id";
function toOrder(r: Row): SavedOrder {
  const base = {
    reference: String(r.reference), userId: maybe(r.user_id), companyId: String(r.company_id), companyName: String(r.company_name), state: String(r.company_state),
    createdAt: String(r.created_at), total: Number(r.total), status: r.status as Status,
  };
  const data = JSON.parse(String(r.data));
  return r.kind === "formation" ? { ...base, kind: "formation", order: parseOrder(data)! } : { ...base, kind: String(r.kind), service: data as ServiceAnswers };
}
export const orderTitle = (o: SavedOrder) => (o.order ? "Company formation" : o.service!.name);
/** Service orders without a listed price wait for a quote. */
export const awaitsQuote = (o: SavedOrder) => !o.order && o.total === 0;

export const ordersFor = (userId: string) => getDb().prepare(`${ORDER_SQL} WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 200`).all(userId).map(toOrder);
export const allOrders = () => getDb().prepare(`${ORDER_SQL} ORDER BY o.created_at DESC LIMIT 500`).all().map(toOrder);
export function orderByReference(reference: string) {
  const r = getDb().prepare(`${ORDER_SQL} WHERE o.reference = ?`).get(reference);
  return r ? toOrder(r) : null;
}

function insertOrder(o: { reference: string; userId: string | null; companyId: string; kind: string; total: number; data: unknown }) {
  const db = getDb();
  db.prepare("INSERT INTO orders (reference, user_id, created_at, total, data, kind, status, company_id) VALUES (?, ?, ?, ?, ?, ?, 'received', ?)")
    .run(o.reference, o.userId, now(), o.total, JSON.stringify(o.data), o.kind, o.companyId);
  addEvent(o.reference, "received", "");
}
export function saveFormation(reference: string, userId: string | null, total: number, order: Order) {
  inTransaction(() => {
    const companyId = addCompany({ userId, name: `${order.name} ${order.designator}`, entity: order.entity, state: order.state, formedHere: true });
    insertOrder({ reference, userId, companyId, kind: "formation", total, data: order });
    if (userId) getDb().prepare("DELETE FROM drafts WHERE user_id = ?").run(userId);
  });
}
export function saveService(o: { reference: string; userId: string; slug: string; total: number; data: ServiceAnswers; company: { id: string } | { name: string; entity: EntityId; state: string } }) {
  inTransaction(() => {
    const companyId = "id" in o.company ? o.company.id : addCompany({ ...o.company, userId: o.userId, formedHere: false });
    insertOrder({ reference: o.reference, userId: o.userId, companyId, kind: o.slug, total: o.total, data: o.data });
  });
}

export type OrderEvent = { createdAt: string; status: Status; note: string };
function addEvent(reference: string, status: Status, note: string) {
  getDb().prepare("INSERT INTO order_events (reference, created_at, status, note) VALUES (?, ?, ?, ?)").run(reference, now(), status, note);
}
export const eventsFor = (reference: string): OrderEvent[] =>
  getDb().prepare("SELECT created_at, status, note FROM order_events WHERE reference = ? ORDER BY id DESC").all(reference)
    .map((r) => ({ createdAt: String(r.created_at), status: r.status as Status, note: String(r.note) }));
export function setStatus(reference: string, status: Status, note: string, total: number) {
  inTransaction(() => {
    getDb().prepare("UPDATE orders SET status = ?, total = ? WHERE reference = ?").run(status, total, reference);
    addEvent(reference, status, note);
  });
}

/* Documents and mail */

export type Doc = { id: string; companyId: string | null; companyName: string; source: "customer" | "staff" | "template" | "mail"; kind: string; name: string; mime: string; size: number; createdAt: string };
const DOC_SQL = "SELECT d.*, c.name AS company_name FROM documents d LEFT JOIN companies c ON c.id = d.company_id";
const toDoc = (r: Row): Doc => ({
  id: String(r.id), companyId: maybe(r.company_id), companyName: maybe(r.company_name) ?? "", source: r.source as Doc["source"], kind: String(r.kind),
  name: String(r.name), mime: String(r.mime), size: Number(r.size), createdAt: String(r.created_at),
});
export const documentsFor = (userId: string) => getDb().prepare(`${DOC_SQL} WHERE c.user_id = ? AND d.source IN ('customer', 'staff') ORDER BY d.created_at DESC`).all(userId).map(toDoc);
export const companyDocuments = (companyId: string) => getDb().prepare(`${DOC_SQL} WHERE d.company_id = ? AND d.source IN ('customer', 'staff') ORDER BY d.created_at DESC`).all(companyId).map(toDoc);
export const templates = () => getDb().prepare(`${DOC_SQL} WHERE d.source = 'template' ORDER BY d.name`).all().map(toDoc);
export function documentById(id: string) {
  const r = getDb().prepare(`${DOC_SQL} WHERE d.id = ?`).get(id);
  return r ? toDoc(r) : null;
}
export function addDocument(d: { id: string; companyId: string | null; source: Doc["source"]; kind: string; name: string; mime: string; size: number }) {
  getDb().prepare("INSERT INTO documents (id, company_id, source, kind, name, mime, size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(d.id, d.companyId, d.source, d.kind, d.name, d.mime, d.size, now());
}
export const removeDocument = (id: string) => getDb().prepare("DELETE FROM documents WHERE id = ?").run(id);

export type Mail = { id: string; companyId: string; companyName: string; state: string; userId: string | null; subject: string; sender: string; note: string; receivedOn: string; read: boolean; documentId: string | null };
const MAIL_SQL = "SELECT m.*, c.name AS company_name, c.state AS company_state, c.user_id AS owner_id FROM mail m JOIN companies c ON c.id = m.company_id";
const toMail = (r: Row): Mail => ({
  id: String(r.id), companyId: String(r.company_id), companyName: String(r.company_name), state: String(r.company_state), userId: maybe(r.owner_id), subject: String(r.subject),
  sender: String(r.sender), note: String(r.note), receivedOn: String(r.received_on), read: r.read_at !== null, documentId: maybe(r.document_id),
});
export const mailFor = (userId: string) => getDb().prepare(`${MAIL_SQL} WHERE c.user_id = ? ORDER BY m.received_on DESC, m.rowid DESC`).all(userId).map(toMail);
export function mailById(id: string) {
  const r = getDb().prepare(`${MAIL_SQL} WHERE m.id = ?`).get(id);
  return r ? toMail(r) : null;
}
export function addMail(m: { companyId: string; subject: string; sender: string; note: string; receivedOn: string; documentId: string | null }) {
  const id = newId("mail");
  getDb().prepare("INSERT INTO mail (id, company_id, subject, sender, note, received_on, document_id) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, m.companyId, m.subject, m.sender, m.note, m.receivedOn, m.documentId);
  return id;
}
export const markRead = (id: string) => getDb().prepare("UPDATE mail SET read_at = ? WHERE id = ? AND read_at IS NULL").run(now(), id);

/* Unfinished order */

export type Draft = { step: number; updatedAt: string; order: Order };
export function draftFor(userId: string): Draft | null {
  const r = getDb().prepare("SELECT * FROM drafts WHERE user_id = ?").get(userId);
  return r ? { step: Number(r.step), updatedAt: String(r.updated_at), order: parseOrder(JSON.parse(String(r.data)))! } : null;
}
export const saveDraft = (userId: string, step: number, order: Order) =>
  getDb().prepare("INSERT INTO drafts (user_id, updated_at, step, data) VALUES (?, ?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET updated_at = excluded.updated_at, step = excluded.step, data = excluded.data")
    .run(userId, now(), step, JSON.stringify(order));
export const deleteDraft = (userId: string) => getDb().prepare("DELETE FROM drafts WHERE user_id = ?").run(userId);

/* Tasks are worked out each time, so they disappear as soon as they are done. */

export type Task = { id: string; title: string; text: string; href: string; action: string; urgent?: boolean };
export function tasksFor(userId: string): Task[] {
  const tasks: Task[] = [];
  const companies = companiesFor(userId);
  const orders = ordersFor(userId);
  const docs = documentsFor(userId);
  for (const o of orders)
    if (o.status === "attention")
      tasks.push({ id: `help-${o.reference}`, urgent: true, title: `${orderTitle(o)} needs your answer`, text: `${o.companyName}. ${eventsFor(o.reference)[0]?.note || statusInfo.attention.text}`, href: `/account/orders/${o.reference}`, action: "See what we need" });
  for (const m of mailFor(userId))
    if (!m.read) tasks.push({ id: m.id, urgent: true, title: `New mail: ${m.subject}`, text: `For ${m.companyName}, received ${niceDate(m.receivedOn)}`, href: `/account/mail/${m.id}`, action: "Read it" });
  for (const c of companies) {
    const formation = orders.find((o) => o.companyId === c.id && o.order);
    if (formation && !["completed", "cancelled"].includes(formation.status) && !docs.some((d) => d.companyId === c.id && d.kind === "identity"))
      tasks.push({ id: `id-${c.id}`, title: "Upload photo ID", text: `${c.name}: a passport or government ID for each person named in the order`, href: `/account/documents?company=${c.id}&kind=identity#upload`, action: "Upload" });
    const due = c.status === "active" ? nextDeadline(c) : null;
    if (due?.kind === "date" && due.days <= 90)
      tasks.push({ id: `due-${c.id}`, urgent: due.days <= 30, title: `State report due ${niceDate(due.date)}`, text: `${c.name}. ${due.fee}`, href: `/account/services/annual-report?company=${c.id}`, action: "Ask us to file it" });
  }
  const draft = draftFor(userId);
  if (draft) tasks.push({ id: "draft", title: "Finish your order", text: `${draft.order.name || "Your new company"}, saved ${niceDate(draft.updatedAt)}`, href: "/start?resume=1", action: "Continue" });
  return tasks;
}
