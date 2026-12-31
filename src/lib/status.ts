/** The path every order follows. Staff move it along in /admin. */
export const track = ["received", "review", "filed", "approved", "completed"] as const;
export type Status = (typeof track)[number] | "attention" | "cancelled";

export const statusInfo: Record<Status, { label: string; text: string }> = {
  received: { label: "Received", text: "We have your order and will check the details next." },
  review: { label: "In review", text: "We are checking the details and preparing the papers." },
  filed: { label: "Filed", text: "Sent to the state or the IRS. They work at their own speed." },
  approved: { label: "Approved", text: "Accepted. We are getting your documents ready." },
  completed: { label: "Completed", text: "Finished. Your documents are in your account." },
  attention: { label: "Needs you", text: "We need something from you before we can go on." },
  cancelled: { label: "Cancelled", text: "This order was cancelled." },
};
export const isStatus = (v: unknown): v is Status => typeof v === "string" && Object.hasOwn(statusInfo, v);

/** What a file is. Customers add the first group and staff add the second. */
export const customerKinds = { identity: "Photo ID or passport", address: "Proof of address", company: "Company document", other: "Something else" } as const;
export const staffKinds = { articles: "Filed articles", certificate: "Certificate of formation", ein: "EIN confirmation", agreement: "Operating agreement", filing: "State filing", receipt: "Receipt", other: "Other document" } as const;
export const kindName = (k: string) => ({ ...staffKinds, ...customerKinds, mail: "Scanned mail", template: "Template" })[k as "mail"] ?? "Document";
