import { customerKinds, staffKinds } from "@/lib/status";
import { isStaff } from "@/server/auth";
import { checkFile, MAX_FILE, writeDocument } from "@/server/files";
import { caller, readForm, refuse, text } from "@/server/http";
import { addDocument, companyById, companyDocuments, newId } from "@/server/records";

export async function POST(request: Request) {
  const user = await caller(request);
  if (!user) return refuse("Log in to upload files.", 401);
  const form = await readForm(request, MAX_FILE);
  if (!form) return refuse("Choose a file under 10 MB.", 413);

  const asStaff = form.get("as") === "staff";
  const asTemplate = form.get("as") === "template";
  if ((asStaff || asTemplate) && !isStaff(user)) return refuse("Not found.", 404);

  const company = await companyById(text(form.get("company")));
  if (!asTemplate && (!company || (!asStaff && company.userId !== user.id))) return refuse("Some details need fixing.", 422, { company: "Choose a company." });
  const kind = text(form.get("kind"));
  if (!asTemplate && !Object.hasOwn(asStaff ? staffKinds : customerKinds, kind)) return refuse("Some details need fixing.", 422, { kind: "Choose what this file is." });
  if (!asTemplate && !asStaff && (await companyDocuments(company!.id)).filter((d) => d.source === "customer").length >= 40) return refuse("This company already has 40 uploads. Remove one first.", 409);

  const file = await checkFile(form.get("file"), asStaff || asTemplate);
  if ("error" in file) return refuse(file.error, 422, { file: file.error });
  const id = newId("doc");
  writeDocument(id, file.content);
  await addDocument({ id, companyId: asTemplate ? null : company!.id, source: asTemplate ? "template" : asStaff ? "staff" : "customer", kind: asTemplate ? "template" : kind, name: file.name, mime: file.mime, size: file.content.length });
  return Response.json({ id }, { status: 201 });
}
