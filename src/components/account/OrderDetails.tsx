import { getEntity } from "@/lib/entities";
import { priceOrder, usd } from "@/lib/order";
import type { SavedOrder } from "@/server/records";
import { Facts } from "./bits";

/** The priced lines of a formation, or the answers given for a service. */
export function OrderDetails({ order }: { order: SavedOrder }) {
  if (!order.order) return <Facts rows={order.service!.answers.map((a) => [a.label, a.value])} />;
  const price = priceOrder(order.order);
  // Prices can change after an order. Then only the saved total is right, so leave the line amounts out.
  const same = price?.total === order.total;
  return (
    <ul className="mt-4 space-y-2 border-t border-line pt-4">
      {price?.lines.map((l) => <li key={l.label} className="flex justify-between gap-4"><span>{l.label}</span>{same && <span className="tabular-nums">{l.amount === null ? "To confirm" : usd(l.amount)}</span>}</li>)}
    </ul>
  );
}

/** Everything the customer told us, for the company page and for staff. */
export function FormationAnswers({ order: o }: { order: NonNullable<SavedOrder["order"]> }) {
  const entity = getEntity(o.entity)!;
  const line = (...parts: string[]) => parts.filter(Boolean).join(", ");
  return (
    <Facts rows={[
      ["Name wanted", `${o.name} ${o.designator}`], ["Other names", line(o.backupName, o.backupName2) || "None"], ["Business", line(o.industry, o.purpose)],
      ["Contact", line(`${o.firstName} ${o.lastName}`, o.email, o.phone, o.country)],
      ["Business address", o.addressChoice === "ours" ? "The one in the package" : line(o.street, o.city, o.region, o.postal, o.addressCountry)],
      ...o.owners.map((p, i): [string, string] => [`${entity.person} ${i + 1}`, line(`${p.firstName} ${p.lastName}`, entity.hasShares ? `${p.percent}%` : "", p.usPerson === "yes" ? "US person" : "Not a US person", p.street, p.city, p.region, p.postal, p.country)]),
    ]} />
  );
}
