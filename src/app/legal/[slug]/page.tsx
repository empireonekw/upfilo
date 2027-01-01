import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { addressLine, site } from "@/lib/site";

/** Starting drafts only. Have a US business lawyer replace them before launch. */
const docs: Record<string, { title: string; sections: [string, string][] }> = {
  terms: {
    title: "Terms of service",
    sections: [
      ["What we do", `${site.name} prepares and files business documents from the information you give us. We are not a law firm and don't give legal or tax advice.`],
      ["What you do", "You give accurate information, have the right to act for everyone you name, and check your documents before we file them."],
      ["Decisions we don't control", "States, the IRS, banks and payment companies decide on applications themselves. Times we give are estimates."],
      ["Renewals", "The price and date of any renewal are shown before you agree to it. You can cancel a renewal before it is charged."],
    ],
  },
  privacy: {
    title: "Privacy",
    sections: [
      ["What we collect", "The company and contact details you enter in an order. The order form does not ask for a Social Security number, passport or card number."],
      ["Why we use it", "To prepare and file your documents, answer you and remind you of deadlines."],
      ["Who receives it", "The state, the IRS and the providers needed for your order. Many states publish parts of a company filing."],
      ["Your choices", `${site.email ? `Email ${site.email}` : `Call ${site.phone.shown} or write to ${site.name}, ${addressLine}`} to see, correct or delete information we hold, unless the law requires us to keep it.`],
    ],
  },
  refunds: {
    title: "Refunds",
    sections: [
      ["Before we start", "Tell us before work begins and we can cancel your order."],
      ["After we start", "Our refund rules for work in progress will be set out here before orders open."],
      ["State fees", "Once a state or agency has been paid, its fee usually can't be returned."],
    ],
  },
};

/** Any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(docs).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return Object.hasOwn(docs, slug) ? { title: docs[slug].title, robots: { index: false } } : {};
}

export default async function Legal({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  if (!Object.hasOwn(docs, slug)) notFound();
  const doc = docs[slug];
  return (
    <article className="wrap band">
      <h1 className="title-lg">{doc.title}</h1>
      <p className="mt-6 max-w-2xl rounded-2xl bg-honey p-5">Draft. A lawyer has not reviewed this page yet, and it is not a final agreement.</p>
      {doc.sections.map(([h, t]) => <section key={h} className="mt-10 max-w-2xl"><h2 className="title-md">{h}</h2><p className="mt-2 text-lg text-muted">{t}</p></section>)}
    </article>
  );
}
