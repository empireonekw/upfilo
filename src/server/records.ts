import "server-only";
import { randomBytes } from "node:crypto";
import { nextDeadline } from "@/lib/compliance";
import type { EntityId } from "@/lib/entities";
import { parseOrder, type Order } from "@/lib/order";
import { statusInfo, type Status } from "@/lib/status";
import { niceDate } from "@/lib/dates";
import { getDb } from "./db";

const now = () => new Date().toISOString();
export const newId = (prefix: string) => `${prefix}_${randomBytes(9).toString("hex")}`;
export const newReference = () => `TEST-${randomBytes(5).toString("hex").toUpperCase()}`;

/** What each collection holds. `_id` is our own id or reference. */
type CompanyRow = Omit<Company, "id"> & { _id: string };
type OrderRow = { _id: string; userId: string | null; companyId: string; kind: string; status: Status; createdAt: string; total: number; email: string | null; data: unknown; events: OrderEvent[] };
type DocRow = Omit<Doc, "id" | "companyName"> & { _id: string };
type MailRow = { _id: string; companyId: string; createdAt: string; subject: string; sender: string; note: string; receivedOn: string; readAt: string | null; documentId: string | null };
type DraftRow = { _id: string; updatedAt: string; step: number; data: unknown };

const companies = async () => (await getDb()).collection<CompanyRow>("companies");
const orders = async () => (await getDb()).collection<OrderRow>("orders");
const documents = async () => (await getDb()).collection<DocRow>("documents");
const mail = async () => (await getDb()).collection<MailRow>("mail");
const drafts = async () => (await getDb()).collection<DraftRow>("drafts");
/** Drops undefined values, which MongoDB would store as null. */
const plain = (data: unknown): unknown => JSON.parse(JSON.stringify(data));

/* Companies */

export type Company = {
  id: string; userId: string | null; createdAt: string; name: string; entity: EntityId; state: string; formedHere: boolean;
  status: "forming" | "active" | "closed"; formedOn: string | null; stateId: string | null; ein: string | null; address: string | null;
  agentName: string | null; agentAddress: string | null; agentRenews: string | null;
};
const toCompany = ({ _id, ...c }: CompanyRow): Company => ({ id: _id, ...c });

export const companiesFor = async (userId: string) => (await (await companies()).find({ userId }).sort({ createdAt: -1 }).toArray()).map(toCompany);
export async function companyById(id: string) {
  const r = await (await companies()).findOne({ _id: id });
  return r ? toCompany(r) : null;
}
/** Null unless the company belongs to this person. */
export async function ownCompany(userId: string, id: string) {
  const c = await companyById(id);
  return c && c.userId === userId ? c : null;
}
/** The companies these rows belong to, by id. */
async function companiesOf(rows: { companyId: string | null }[]) {
  const ids = [...new Set(rows.map((r) => r.companyId).filter((id) => id !== null))];
  const found = ids.length ? await (await companies()).find({ _id: { $in: ids } }).toArray() : [];
  return new Map(found.map((c) => [c._id, toCompany(c)]));
}
export async function addCompany(c: { userId: string | null; name: string; entity: EntityId; state: string; formedHere: boolean }) {
  const id = newId("co");
  await (await companies()).insertOne({
    _id: id, userId: c.userId, createdAt: now(), name: c.name, entity: c.entity, state: c.state, formedHere: c.formedHere, status: c.formedHere ? "forming" : "active",
    formedOn: null, stateId: null, ein: null, address: null, agentName: null, agentAddress: null, agentRenews: null,
  });
  return id;
}
export type CompanyFacts = Pick<Company, "name" | "status" | "formedOn" | "stateId" | "ein" | "address" | "agentName" | "agentAddress" | "agentRenews">;
export async function updateCompany(id: string, f: CompanyFacts) {
  await (await companies()).updateOne({ _id: id }, { $set: f });
}

/** Orders placed before signing up join the account once its email address is confirmed. */
export async function adoptOrders(userId: string, email: string) {
  const all = await orders();
  const found = await all.find({ email: email.toLowerCase(), userId: null, kind: "formation" }, { projection: { companyId: 1 } }).toArray();
  for (const r of found) {
    // The company goes first: if this stops halfway, the order is found again next time.
    await (await companies()).updateOne({ _id: r.companyId, userId: null }, { $set: { userId } });
    await all.updateOne({ _id: r._id, userId: null }, { $set: { userId } });
  }
}

/* Orders */

export type ServiceAnswers = { name: string; answers: { label: string; value: string }[] };
export type SavedOrder = { reference: string; userId: string | null; companyId: string; companyName: string; state: string; createdAt: string; total: number; status: Status } & (
  | { kind: "formation"; order: Order; service?: undefined }
  | { kind: string; order?: undefined; service: ServiceAnswers }
);
async function toOrders(rows: OrderRow[]): Promise<SavedOrder[]> {
  const owners = await companiesOf(rows);
  return rows.flatMap((r): SavedOrder[] => {
    const company = owners.get(r.companyId);
    if (!company) return [];
    const base = { reference: r._id, userId: r.userId, companyId: r.companyId, companyName: company.name, state: company.state, createdAt: r.createdAt, total: r.total, status: r.status };
    return [r.kind === "formation" ? { ...base, kind: "formation", order: parseOrder(r.data)! } : { ...base, kind: r.kind, service: r.data as ServiceAnswers }];
  });
}
export const orderTitle = (o: SavedOrder) => (o.order ? "Company formation" : o.service!.name);
/** Service orders without a listed price wait for a quote. */
export const awaitsQuote = (o: SavedOrder) => !o.order && o.total === 0;

export const ordersFor = async (userId: string) => toOrders(await (await orders()).find({ userId }).sort({ createdAt: -1 }).limit(200).toArray());
export const allOrders = async () => toOrders(await (await orders()).find().sort({ createdAt: -1 }).limit(500).toArray());
export async function orderByReference(reference: string) {
  const r = await (await orders()).findOne({ _id: reference });
  return r ? ((await toOrders([r]))[0] ?? null) : null;
}

async function insertOrder(o: { reference: string; userId: string | null; companyId: string; kind: string; total: number; email: string | null; data: unknown }) {
  const createdAt = now();
  await (await orders()).insertOne({
    _id: o.reference, userId: o.userId, companyId: o.companyId, kind: o.kind, status: "received", createdAt, total: o.total,
    email: o.email, data: plain(o.data), events: [{ createdAt, status: "received", note: "" }],
  });
}
/** Saves an order with the new company it is for. If the order can't be saved, the company isn't kept. */
async function insertWithCompany(company: Parameters<typeof addCompany>[0], order: Omit<Parameters<typeof insertOrder>[0], "companyId">) {
  const companyId = await addCompany(company);
  try {
    await insertOrder({ ...order, companyId });
  } catch (error) {
    await (await companies()).deleteOne({ _id: companyId });
    throw error;
  }
}
export async function saveFormation(reference: string, userId: string | null, total: number, order: Order) {
  await insertWithCompany(
    { userId, name: `${order.name} ${order.designator}`, entity: order.entity, state: order.state, formedHere: true },
    { reference, userId, kind: "formation", total, email: order.email.toLowerCase(), data: order },
  );
  if (userId) await deleteDraft(userId);
}
export async function saveService(o: { reference: string; userId: string; slug: string; total: number; data: ServiceAnswers; company: { id: string } | { name: string; entity: EntityId; state: string } }) {
  const order = { reference: o.reference, userId: o.userId, kind: o.slug, total: o.total, email: null, data: o.data };
  if ("id" in o.company) await insertOrder({ ...order, companyId: o.company.id });
  else await insertWithCompany({ ...o.company, userId: o.userId, formedHere: false }, order);
}

export type OrderEvent = { createdAt: string; status: Status; note: string };
/** Newest first. */
export const eventsFor = async (reference: string): Promise<OrderEvent[]> =>
  ((await (await orders()).findOne({ _id: reference }, { projection: { events: 1 } }))?.events ?? []).reverse();
export async function setStatus(reference: string, status: Status, note: string, total: number) {
  await (await orders()).updateOne({ _id: reference }, { $set: { status, total }, $push: { events: { createdAt: now(), status, note } } });
}

/* Documents and mail */

export type Doc = { id: string; companyId: string | null; companyName: string; source: "customer" | "staff" | "template" | "mail"; kind: string; name: string; mime: string; size: number; createdAt: string };
async function toDocs(rows: DocRow[]): Promise<Doc[]> {
  const owners = await companiesOf(rows);
  return rows.map(({ _id, ...d }) => ({ id: _id, ...d, companyName: (d.companyId && owners.get(d.companyId)?.name) || "" }));
}
const filed = async (companyIds: string[]) => toDocs(await (await documents()).find({ companyId: { $in: companyIds }, source: { $in: ["customer", "staff"] } }).sort({ createdAt: -1 }).toArray());
export const documentsFor = async (userId: string) => filed((await companiesFor(userId)).map((c) => c.id));
export const companyDocuments = (companyId: string) => filed([companyId]);
export const templates = async () => toDocs(await (await documents()).find({ source: "template" }).sort({ name: 1 }).toArray());
export async function documentById(id: string) {
  const r = await (await documents()).findOne({ _id: id });
  return r ? (await toDocs([r]))[0] : null;
}
export async function addDocument({ id, ...d }: { id: string; companyId: string | null; source: Doc["source"]; kind: string; name: string; mime: string; size: number }) {
  await (await documents()).insertOne({ _id: id, ...d, createdAt: now() });
}
export async function removeDocument(id: string) {
  await (await documents()).deleteOne({ _id: id });
}

export type Mail = { id: string; companyId: string; companyName: string; state: string; userId: string | null; subject: string; sender: string; note: string; receivedOn: string; read: boolean; documentId: string | null };
const toMail = (r: MailRow, c: Company): Mail => ({
  id: r._id, companyId: r.companyId, companyName: c.name, state: c.state, userId: c.userId, subject: r.subject,
  sender: r.sender, note: r.note, receivedOn: r.receivedOn, read: r.readAt !== null, documentId: r.documentId,
});
export async function mailFor(userId: string) {
  const owned = new Map((await companiesFor(userId)).map((c) => [c.id, c]));
  const rows = await (await mail()).find({ companyId: { $in: [...owned.keys()] } }).sort({ receivedOn: -1, createdAt: -1 }).toArray();
  return rows.map((r) => toMail(r, owned.get(r.companyId)!));
}
export async function mailById(id: string) {
  const r = await (await mail()).findOne({ _id: id });
  const company = r && (await companyById(r.companyId));
  return company ? toMail(r, company) : null;
}
export async function addMail(m: { companyId: string; subject: string; sender: string; note: string; receivedOn: string; documentId: string | null }) {
  const id = newId("mail");
  await (await mail()).insertOne({ _id: id, ...m, createdAt: now(), readAt: null });
  return id;
}
export async function markRead(id: string) {
  await (await mail()).updateOne({ _id: id, readAt: null }, { $set: { readAt: now() } });
}

/* Unfinished order */

export type Draft = { step: number; updatedAt: string; order: Order };
export async function draftFor(userId: string): Promise<Draft | null> {
  const r = await (await drafts()).findOne({ _id: userId });
  return r ? { step: r.step, updatedAt: r.updatedAt, order: parseOrder(r.data)! } : null;
}
export async function saveDraft(userId: string, step: number, order: Order) {
  await (await drafts()).updateOne({ _id: userId }, { $set: { updatedAt: now(), step, data: plain(order) } }, { upsert: true });
}
export async function deleteDraft(userId: string) {
  await (await drafts()).deleteOne({ _id: userId });
}

/* Tasks are worked out each time, so they disappear as soon as they are done. */

export type Task = { id: string; title: string; text: string; href: string; action: string; urgent?: boolean };
export async function tasksFor(userId: string): Promise<Task[]> {
  const tasks: Task[] = [];
  const [companies, orders, docs, letters, draft] = await Promise.all([companiesFor(userId), ordersFor(userId), documentsFor(userId), mailFor(userId), draftFor(userId)]);
  for (const o of orders)
    if (o.status === "attention")
      tasks.push({ id: `help-${o.reference}`, urgent: true, title: `${orderTitle(o)} needs your answer`, text: `${o.companyName}. ${(await eventsFor(o.reference))[0]?.note || statusInfo.attention.text}`, href: `/account/orders/${o.reference}`, action: "See what we need" });
  for (const m of letters)
    if (!m.read) tasks.push({ id: m.id, urgent: true, title: `New mail: ${m.subject}`, text: `For ${m.companyName}, received ${niceDate(m.receivedOn)}`, href: `/account/mail/${m.id}`, action: "Read it" });
  for (const c of companies) {
    const formation = orders.find((o) => o.companyId === c.id && o.order);
    if (formation && !["completed", "cancelled"].includes(formation.status) && !docs.some((d) => d.companyId === c.id && d.kind === "identity"))
      tasks.push({ id: `id-${c.id}`, title: "Upload photo ID", text: `${c.name}: a passport or government ID for each person named in the order`, href: `/account/documents?company=${c.id}&kind=identity#upload`, action: "Upload" });
    const due = c.status === "active" ? nextDeadline(c) : null;
    if (due?.kind === "date" && due.days <= 90)
      tasks.push({ id: `due-${c.id}`, urgent: due.days <= 30, title: `State report due ${niceDate(due.date)}`, text: `${c.name}. ${due.fee}`, href: `/account/services/annual-report?company=${c.id}`, action: "Ask us to file it" });
  }
  if (draft) tasks.push({ id: "draft", title: "Finish your order", text: `${draft.order.name || "Your new company"}, saved ${niceDate(draft.updatedAt)}`, href: "/start?resume=1", action: "Continue" });
  return tasks;
}
