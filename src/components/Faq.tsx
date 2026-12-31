import { Icon } from "./Icon";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <div className="space-y-2.5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {items.map((i) => (
        <details key={i.q} className="group pane rounded-[20px] open:bg-white open:shadow-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-4.5 text-lg [&::-webkit-details-marker]:hidden">
            {i.q}<Icon name="plus" className="size-5 text-muted transition-transform group-open:rotate-45" />
          </summary>
          <p className="max-w-[62ch] px-6 pb-6 text-muted">{i.a}</p>
        </details>
      ))}
    </div>
  );
}
