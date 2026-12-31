import { isStaff } from "@/server/auth";
import { deleteDocument, readDocument } from "@/server/files";
import { caller, refuse } from "@/server/http";
import { companyById, documentById, removeDocument } from "@/server/records";

const missing = () => refuse("That file doesn't exist.", 404);

export async function GET(request: Request, { params }: RouteContext<"/api/documents/[id]">) {
  const user = await caller(request);
  if (!user) return refuse("Log in to open this file.", 401);
  const doc = await documentById((await params).id);
  if (!doc) return missing();
  const allowed = doc.source === "template" || isStaff(user) || (doc.companyId && (await companyById(doc.companyId))?.userId === user.id);
  const content = allowed ? readDocument(doc.id) : null;
  if (!content) return missing();
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": doc.mime, "Content-Length": String(content.length), "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `attachment; filename="${doc.name.replace(/[^\x20-\x7e]|["\\]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(doc.name)}`,
    },
  });
}

/** Customers can remove what they uploaded. Staff can remove anything except scanned mail. */
export async function DELETE(request: Request, { params }: RouteContext<"/api/documents/[id]">) {
  const user = await caller(request);
  const doc = await documentById((await params).id);
  if (!user || !doc || doc.source === "mail") return missing();
  const own = doc.source === "customer" && doc.companyId && (await companyById(doc.companyId))?.userId === user.id;
  if (!own && !isStaff(user)) return missing();
  await removeDocument(doc.id);
  deleteDocument(doc.id);
  return new Response(null, { status: 204 });
}
