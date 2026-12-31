import { statusInfo } from "@/lib/status";
import { readJson, refuse, text } from "@/server/http";
import { eventsFor, orderByReference, orderTitle } from "@/server/records";

const tries = new Map<string, { count: number; until: number }>();
function tooMany(key: string) {
  const time = Date.now();
  if (tries.size > 5000) for (const [k, v] of tries) if (v.until < time) tries.delete(k);
  const t = tries.get(key);
  if (!t || t.until < time) return void tries.set(key, { count: 1, until: time + 10 * 60_000 });
  return ++t.count > 10;
}

/** Shows progress only. Names, addresses and files stay behind the login. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const reference = text(body?.reference, 40).toUpperCase();
  const email = text(body?.email, 200).toLowerCase();
  if (!reference || !email) return refuse("Enter your order reference and email address.");
  if (tooMany(email) || tooMany(reference)) return refuse("Too many tries. Wait ten minutes and try again.", 429);
  const order = await orderByReference(reference);
  // The same answer for a wrong reference and a wrong email, so neither can be guessed.
  if (!order?.order || order.order.email.toLowerCase() !== email) return refuse("We can't find an order with that reference and email address.", 404);
  return Response.json({
    reference: order.reference, title: orderTitle(order), status: order.status, createdAt: order.createdAt,
    events: (await eventsFor(reference)).map((e) => ({ createdAt: e.createdAt, label: statusInfo[e.status].label })),
  });
}
