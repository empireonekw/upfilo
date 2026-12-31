import type { EntityId } from "./entities";
import { stateGuides } from "./states";

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export type Deadline =
  | { kind: "date"; date: string; days: number; what: string; fee: string }
  | { kind: "none"; what: string }
  | { kind: "unknown"; what: string };

/** The next yearly state deadline. Only covers states with a guide, and only LLCs. */
export function nextDeadline(c: { state: string; entity: EntityId; formedOn: string | null }, today = new Date()): Deadline {
  const guide = stateGuides.find((g) => g.code === c.state);
  if (!guide || c.entity !== "llc") return { kind: "unknown", what: "We will confirm this company's yearly dates with you." };
  if (c.state === "NM") return { kind: "none", what: guide.yearly };
  const fixed: Record<string, [number, number]> = { DE: [6, 1], TX: [5, 15], FL: [5, 1] };
  const [month, day] = fixed[c.state] ?? [c.formedOn ? Number(c.formedOn.slice(5, 7)) : 0, 1];
  if (!month) return { kind: "unknown", what: "We need the formation date to work this out." };
  const now = today.toISOString().slice(0, 10);
  // The first report falls in the year after the company is formed.
  let year = Math.max(Number(now.slice(0, 4)), c.formedOn ? Number(c.formedOn.slice(0, 4)) + 1 : 0);
  if (iso(year, month, day) < now) year++;
  const date = iso(year, month, day);
  return { kind: "date", date, days: Math.round((Date.parse(date) - Date.parse(now)) / 864e5), what: guide.due, fee: guide.yearly };
}
