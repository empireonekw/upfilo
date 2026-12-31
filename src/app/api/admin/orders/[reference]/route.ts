import { isDay } from "@/lib/dates";
import { site } from "@/lib/site";
import { isStatus, statusInfo } from "@/lib/status";
import { getAuth, isStaff } from "@/server/auth";
import { sendEmail } from "@/server/email";
import { caller, readJson, refuse, text } from "@/server/http";
import { orderByReference, orderTitle, setStatus, updateCompany, companyById } from "@/server/records";

/** Staff only: move an order along, or save the facts about its company. */
export async function POST(request: Request, { params }: RouteContext<"/api/admin/orders/[reference]">) {
  if (!isStaff(await caller(request))) return refuse("Not found.", 404);
  const order = await orderByReference((await params).reference);
  const body = await readJson(request);
  if (!order || !body) return refuse("Not found.", 404);

  if (body.action === "status") {
    const total = Number(body.total);
    if (!isStatus(body.status)) return refuse("Some details need fixing.", 422, { status: "Choose a status." });
    if (!Number.isFinite(total) || total < 0 || total > 100_000) return refuse("Some details need fixing.", 422, { total: "Enter an amount in dollars." });
    const note = text(body.note, 1000);
    if (body.status === "attention" && !note) return refuse("Some details need fixing.", 422, { note: "Say what you need from the customer." });
    await setStatus(order.reference, body.status, note, Math.round(total * 100) / 100);

    const email = order.order?.email ?? (await accountEmail(order.userId));
    let emailed = false;
    if (email) {
      try {
        await sendEmail({ to: email, subject: `${orderTitle(order)}: ${statusInfo[body.status].label.toLowerCase()}`, text: `${order.companyName}, order ${order.reference}\n\n${statusInfo[body.status].text}${note ? `\n\n${note}` : ""}`, link: `${site.url}/account/orders/${order.reference}` });
        emailed = true;
      } catch (error) {
        console.error("Status email failed", error);
      }
    }
    return Response.json({ message: emailed ? "Saved, and the customer was emailed." : "Saved, but the email to the customer didn't go out." });
  }

  if (body.action === "company") {
    const company = (await companyById(order.companyId))!;
    const errors: Record<string, string> = {};
    const day = (k: string) => { const v = text(body[k], 10); if (v && !isDay(v)) errors[k] = "Enter a real date."; return v || null; };
    const facts = {
      name: text(body.name, 160) || company.name, status: (["forming", "active", "closed"] as const).find((s) => s === body.companyStatus) ?? company.status,
      formedOn: day("formedOn"), stateId: text(body.stateId, 60) || null, ein: text(body.ein, 12) || null, address: text(body.address) || null,
      agentName: text(body.agentName, 160) || null, agentAddress: text(body.agentAddress) || null, agentRenews: day("agentRenews"),
    };
    if (facts.ein && !/^\d{2}-\d{7}$/.test(facts.ein)) errors.ein = "Write it like 12-3456789.";
    if (Object.keys(errors).length) return refuse("Some details need fixing.", 422, errors);
    await updateCompany(company.id, facts);
    return Response.json({ message: "Company details saved." });
  }
  return refuse("Unknown action.");
}

async function accountEmail(userId: string | null) {
  if (!userId) return null;
  return (await (await getAuth()).$context).internalAdapter.findUserById(userId).then((u) => u?.email ?? null);
}
