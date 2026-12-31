import type { Metadata } from "next";
import { Cta } from "@/components/Cta";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { PhotoFrame } from "@/components/Photo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About", description: `How ${site.name} works, what it does and what it doesn't do.` };

const promises = [
  { icon: "search", title: "The whole price, first", text: "The package, the state's fee and next year's renewals appear before we ask for your details." },
  { icon: "file", title: "No promise we can't keep", text: "States, the IRS and banks make their own decisions. We tell you what we control and what we don't." },
  { icon: "check", title: "Yes means yes", text: "Extras start switched off. Nothing goes into your order unless you add it." },
] as const;

export default function About() {
  return (
    <>
      <PageHead title="Company formation" second="with the costs in view"><p>{site.name} takes care of the forms and shows you what they cost, this year and next.</p></PageHead>
      <div className="wrap mb-3.5"><PhotoFrame id="about-team" sizes="(min-width: 1240px) 1176px, 100vw" className="aspect-[4/3] rounded-[32px] sm:aspect-[24/11]" /></div>
      <section className="wrap grid gap-3.5 pb-24 md:grid-cols-3">
        {promises.map((p, i) => (
          <div key={p.title} className={`flex min-h-80 flex-col rounded-3xl p-7 ${["glow", "card", "night"][i]}`}>
            <span className={`tile ${i === 2 ? "bg-honey text-ink" : "tile-dark"}`}><Icon name={p.icon} /></span>
            <h2 className="title-md mt-auto pt-12">{p.title}</h2><p className={`mt-2 ${["", "text-muted", "text-white/75"][i]}`}>{p.text}</p>
          </div>
        ))}
      </section>
      <Cta />
    </>
  );
}
