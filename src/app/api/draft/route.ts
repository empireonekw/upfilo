import { parseOrder, stepFields } from "@/lib/order";
import { caller, readJson, refuse } from "@/server/http";
import { deleteDraft, saveDraft } from "@/server/records";

export async function PUT(request: Request) {
  const user = await caller(request);
  if (!user) return refuse("Log in to save your order.", 401);
  const body = await readJson(request);
  const order = parseOrder(body?.order);
  const step = Number(body?.step);
  if (!order || !Number.isInteger(step) || step < 0 || step >= stepFields.length) return refuse("The order could not be read.");
  await saveDraft(user.id, step, { ...order, agreeDetails: false, agreeRenewal: false });
  return new Response(null, { status: 204 });
}

export async function DELETE(request: Request) {
  const user = await caller(request);
  if (!user) return refuse("Log in first.", 401);
  await deleteDraft(user.id);
  return new Response(null, { status: 204 });
}
