import type { Metadata } from "next";
import { DocRows, Empty, PageTitle } from "@/components/account/bits";
import { RemoveFile, UploadForm } from "@/components/account/forms";
import { customerKinds } from "@/lib/status";
import { requireUser } from "@/server/auth";
import { companiesFor, documentsFor } from "@/server/records";

export const metadata: Metadata = { title: "Documents" };

export default async function Documents({ searchParams }: PageProps<"/account/documents">) {
  const user = await requireUser("/account/documents");
  const q = await searchParams;
  const companies = (await companiesFor(user.id)).map(({ id, name, state }) => ({ id, name, state }));
  const docs = await documentsFor(user.id);
  const ours = docs.filter((d) => d.source === "staff");
  const yours = docs.filter((d) => d.source === "customer");
  const chosen = companies.find((c) => c.id === q.company)?.id;
  const kind = typeof q.kind === "string" && Object.hasOwn(customerKinds, q.kind) ? q.kind : undefined;
  return (
    <>
      <PageTitle title="Documents">Your company papers, and the files you send us.</PageTitle>
      <h2 className="title-md mb-4">From us</h2>
      {ours.length ? <DocRows docs={ours} /> : <Empty>Filed articles, your EIN letter and other papers appear here when they are ready.</Empty>}
      <h2 className="title-md mt-10 mb-4">From you</h2>
      {yours.length > 0 && <DocRows docs={yours} remove={(d) => <RemoveFile id={d.id} name={d.name} />} />}
      {companies.length ? (
        <section id="upload" className="card mt-3.5 scroll-mt-24 p-6 sm:p-8">
          <h3 className="title-md">Send us a file</h3>
          <p className="mt-1 mb-6 text-muted">Files are encrypted when we store them. Only you and our staff can open them.</p>
          <UploadForm key={`${chosen}${kind}`} companies={companies} initial={chosen} kind={kind} />
        </section>
      ) : <Empty>You can upload files once you have a company here.</Empty>}
    </>
  );
}
