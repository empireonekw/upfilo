import { getCatalogItem } from "@/lib/catalog";
import { getEntity } from "@/lib/entities";
import { getState } from "@/lib/states";
import { caller, closed, ordersOpen, readJson, refuse, text } from "@/server/http";
import { newReference, ownCompany, saveService } from "@/server/records";

export async function POST(request: Request) {
  const user = await caller(request);
  if (!user) return refuse("Log in to order a service.", 401);
  const body = await readJson(request);
  const item = getCatalogItem(text(body?.service));
  if (!body || !item) return refuse("That service doesn't exist.");

  const errors: Record<string, string> = {};
  const given = (body.answers ?? {}) as Record<string, unknown>;
  const answers: { label: string; value: string }[] = [];
  for (const f of item.fields) {
    let value = text(given[f.id], 1500);
    if (!value) {
      if (!f.optional) errors[f.id] = f.type === "state" || f.type === "select" ? "Choose one." : "Fill this in.";
      continue;
    }
    if (f.type === "state") value = getState(value)?.name ?? "";
    if (!value || (f.type === "select" && !f.options!.includes(value))) errors[f.id] = "Choose one.";
    else answers.push({ label: f.label, value });
  }

  const companyId = text(body.company);
  let company: Parameters<typeof saveService>[0]["company"] | null = null;
  if (companyId === "new") {
    const name = text(body.companyName, 120), entity = getEntity(text(body.companyEntity)), state = getState(text(body.companyState));
    if (!name) errors.companyName = "Enter the company's legal name.";
    if (!entity) errors.companyEntity = "Choose a business type.";
    if (!state) errors.companyState = "Choose a state.";
    if (name && entity && state) company = { name, entity: entity.id, state: state.code };
  } else {
    const own = await ownCompany(user.id, companyId);
    if (own) company = { id: own.id };
    else errors.company = "Choose a company.";
  }
  if (Object.keys(errors).length || !company) return refuse("Some details need fixing.", 422, errors);
  if (!ordersOpen()) return closed();

  const reference = newReference();
  await saveService({ reference, userId: user.id, slug: item.slug, total: item.price ?? 0, data: { name: item.name, answers }, company });
  return Response.json({ reference }, { status: 201 });
}
