import { Icon, type IconName } from "@/components/Icon";

const keeps: { icon: IconName; title: string; text: string }[] = [
  { icon: "file", title: "Your orders", text: "Reference, state and total in one place" },
  { icon: "person", title: "Your details", text: "Filled in for you on the next order" },
  { icon: "repeat", title: "Next year's cost", text: "Shown beside every order you place" },
];

export function AuthShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="emboss">
      <div className="wrap grid items-start gap-3.5 pt-6 pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-10">
        <div className="card rise p-6 sm:p-10">
          <h1 className="text-[clamp(32px,4vw,44px)] leading-tight font-medium tracking-[-.03em]">{title}</h1>
          {intro && <div className="mt-2 text-muted">{intro}</div>}
          <div className="mt-8">{children}</div>
        </div>
        <aside className="glow hidden rounded-[32px] p-3 lg:sticky lg:top-24 lg:block">
          <div className="glass flex min-h-[520px] flex-col p-7">
            <h2 className="title-lg">One account.<span className="block text-[#565d59]">Everything you filed.</span></h2>
            <ul className="mt-auto space-y-2 pt-16">
              {keeps.map((k) => (
                <li key={k.title} className="row flex items-center gap-3.5 p-3"><span className="tile"><Icon name={k.icon} /></span><span><span className="block">{k.title}</span><span className="block text-[15px] text-[#4a504d]">{k.text}</span></span></li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
