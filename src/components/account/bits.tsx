import Link from "next/link";
import type { ReactNode } from "react";
import { niceDate } from "@/lib/dates";
import { getEntity } from "@/lib/entities";
import { usd } from "@/lib/packages";
import { kindName, statusInfo, track, type Status } from "@/lib/status";
import { awaitsQuote, orderTitle, type Company, type Doc, type OrderEvent, type SavedOrder } from "@/server/records";
import { Icon } from "../Icon";

export function PageTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="title-lg break-words">{title}</h1>{children && <p className="mt-2 max-w-xl text-muted">{children}</p>}</div>
      {action}
    </div>
  );
}

export function Pill({ status }: { status: Status }) {
  const look = status === "attention" ? "bg-honey" : status === "completed" || status === "approved" ? "bg-[#cfe9d6]" : status === "cancelled" ? "bg-line" : "bg-sky";
  return <span className={`inline-block rounded-full px-3 py-1 text-[14px] whitespace-nowrap ${look}`}>{statusInfo[status].label}</span>;
}
export function CompanyPill({ status }: { status: Company["status"] }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-[14px] whitespace-nowrap ${status === "active" ? "bg-[#cfe9d6]" : status === "closed" ? "bg-line" : "bg-sky"}`}>{{ forming: "Being formed", active: "Active", closed: "Closed" }[status]}</span>;
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="card p-7 text-lg text-muted">{children}</div>;

export const amount = (o: SavedOrder) => (awaitsQuote(o) ? "Quote to come" : `${usd(o.total)}${o.order && o.order.entity !== "llc" ? " + state fee" : ""}`);

export function OrderRows({ orders, base = "/account/orders" }: { orders: SavedOrder[]; base?: string }) {
  return (
    <ul className="card divide-y divide-line p-2">
      {orders.map((o) => (
        <li key={o.reference}>
          <Link href={`${base}/${o.reference}`} className="grid grid-cols-[46px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-2xl p-3 hover:bg-ground md:grid-cols-[46px_minmax(0,1.5fr)_1fr_8.5rem_7.5rem]">
            <span className="tile bg-ground shadow-none">{o.state}</span>
            <span className="min-w-0"><span className="block text-lg break-words">{orderTitle(o)}</span><span className="block text-[15px] break-words text-muted">{o.companyName}</span></span>
            <span className="max-md:hidden"><span className="block text-[15px]">{niceDate(o.createdAt)}</span><span className="block text-[14px] text-muted">{o.reference}</span></span>
            <span className="text-right tabular-nums max-md:hidden">{amount(o)}</span>
            <span className="text-right"><Pill status={o.status} /></span>
            <span className="col-span-2 col-start-2 text-[15px] text-muted md:hidden">{niceDate(o.createdAt)}, {amount(o)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Five steps in a row, with the current one filled in. */
export function Progress({ status, last }: { status: Status; last: Status }) {
  const at = track.indexOf((status === "attention" || status === "cancelled" ? last : status) as (typeof track)[number]);
  return (
    <ol className="grid grid-cols-5 gap-1.5" aria-label="Progress">
      {track.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined}>
          <span className={`block h-1.5 rounded-full ${i <= at ? "bg-ink" : "bg-line"}`} />
          <span className={`mt-2 block text-[13px] sm:text-[15px] ${i === at ? "" : "text-muted"}`}>{statusInfo[s].label}</span>
        </li>
      ))}
    </ol>
  );
}
/** The furthest normal step an order reached, for orders that are paused. */
export const lastStep = (events: OrderEvent[]): Status => events.find((e) => (track as readonly string[]).includes(e.status))?.status ?? "received";

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className="mt-3">{rows.map(([k, v]) => <div key={k} className="grid gap-x-4 py-2 sm:grid-cols-[170px_minmax(0,1fr)]"><dt className="text-muted">{k}</dt><dd className="break-words">{v || <span className="text-muted">Not known yet</span>}</dd></div>)}</dl>;
}
export const companyFacts = (c: Company): [string, ReactNode][] => [
  ["Type", getEntity(c.entity)?.name], ["State", c.state], ["Formed on", c.formedOn && niceDate(c.formedOn)], ["State file number", c.stateId], ["EIN", c.ein], ["Address", c.address],
];

export function DocRows({ docs, remove }: { docs: Doc[]; remove?: (d: Doc) => ReactNode }) {
  return (
    <ul className="card divide-y divide-line p-2">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
          <span className="tile bg-ground shadow-none"><Icon name="file" /></span>
          <span className="min-w-0 flex-1 basis-48"><span className="block text-lg break-words">{d.kind === "template" ? d.name : kindName(d.kind)}</span><span className="block text-[15px] break-words text-muted">{[d.kind !== "template" && d.name, d.companyName, niceDate(d.createdAt)].filter(Boolean).join(", ")}</span></span>
          <a href={`/api/documents/${d.id}`} download className="btn btn-light min-h-11 px-4 py-2" aria-label={`Download ${d.name}`}>Download</a>
          {remove?.(d)}
        </li>
      ))}
    </ul>
  );
}
