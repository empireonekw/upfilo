import { parseOrder, priceOrder, validate } from "@/lib/order";
import { getSession } from "@/server/auth";
import { closed, ordersOpen, readJson, refuse } from "@/server/http";
import { newReference, saveFormation } from "@/server/records";

/**
 * Test-mode order intake. In development it saves the order, linked to the
 * signed-in account if there is one. It takes no payment and files nothing. In
 * production it refuses orders until you connect payments here.
 */
export async function POST(request: Request) {
  const order = parseOrder(await readJson(request));
  if (!order) return refuse("The order could not be read.");
  const errors = validate(order);
  if (Object.keys(errors).length) return refuse("Some details need fixing.", 422, errors);
  if (!ordersOpen()) return closed();

  // Never trust a total sent by the browser: work it out again here.
  const price = priceOrder(order)!;
  const reference = newReference();
  // The account comes from the session, never from the request body.
  const session = await getSession();
  await saveFormation(reference, session?.user.id ?? null, price.total, order);
  return Response.json({ reference, total: price.total }, { status: 201 });
}
