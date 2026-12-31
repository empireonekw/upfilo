import { isDay } from "@/lib/dates";
import { site } from "@/lib/site";
import { getAuth, isStaff } from "@/server/auth";
import { sendEmail } from "@/server/email";
import { checkFile, MAX_FILE, writeDocument } from "@/server/files";
import { caller, readForm, refuse, text } from "@/server/http";
import { addDocument, addMail, companyById, newId } from "@/server/records";

/** Staff only: put a scanned letter in a customer's mailbox. */
export async function POST(request: Request) {
  if (!isStaff(await caller(request))) return refuse("Not found.", 404);
  const form = await readForm(request, MAX_FILE);
  if (!form) return refuse("Choose a file under 10 MB.", 413);
  const company = await companyById(text(form.get("company")));
  if (!company) return refuse("Not found.", 404);

  const m = { subject: text(form.get("subject"), 160), sender: text(form.get("sender"), 160), note: text(form.get("note"), 1000), receivedOn: text(form.get("receivedOn"), 10) };
  const errors: Record<string, string> = {};
  if (!m.subject) errors.subject = "Enter a subject.";
  if (!m.sender) errors.sender = "Say who sent it.";
  if (!isDay(m.receivedOn)) errors.receivedOn = "Enter the date it arrived.";
  const scan = form.get("file");
  const file = scan instanceof File && scan.size ? await checkFile(scan) : null;
  if (file && "error" in file) errors.file = file.error;
  if (Object.keys(errors).length) return refuse("Some details need fixing.", 422, errors);

  let documentId: string | null = null;
  if (file && "content" in file) {
    documentId = newId("doc");
    writeDocument(documentId, file.content);
    await addDocument({ id: documentId, companyId: company.id, source: "mail", kind: "mail", name: file.name, mime: file.mime, size: file.content.length });
  }
  const id = await addMail({ companyId: company.id, ...m, documentId });
  const user = company.userId ? await (await (await getAuth()).$context).internalAdapter.findUserById(company.userId) : null;
  try {
    // The email says that mail arrived, not what it says.
    if (user) await sendEmail({ to: user.email, subject: "New mail for your company", text: `A letter for ${company.name} is in your mailbox.`, link: `${site.url}/account/mail/${id}` });
  } catch (error) {
    console.error("Mail notice failed", error);
  }
  return Response.json({ message: "The letter is in the customer's mailbox." }, { status: 201 });
}
