import { caller, refuse } from "@/server/http";
import { mailById, markRead } from "@/server/records";

/** Marks a letter as read. */
export async function POST(request: Request, { params }: RouteContext<"/api/mail/[id]">) {
  const user = await caller(request);
  const mail = await mailById((await params).id);
  if (!user || !mail || mail.userId !== user.id) return refuse("That letter doesn't exist.", 404);
  await markRead(mail.id);
  return new Response(null, { status: 204 });
}
