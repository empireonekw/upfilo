import type { Metadata } from "next";
import { DocRows, Empty, PageTitle } from "@/components/account/bits";
import { requireUser } from "@/server/auth";
import { templates } from "@/server/records";

export const metadata: Metadata = { title: "Templates" };

export default async function Templates() {
  await requireUser("/account/templates");
  const docs = await templates();
  return (
    <>
      <PageTitle title="Templates">Blank papers to edit for your company. They aren&apos;t written for your situation, so ask a lawyer to check anything important.</PageTitle>
      {docs.length ? <DocRows docs={docs} /> : <Empty>No templates have been added yet.</Empty>}
    </>
  );
}
