import Link from "next/link";
import { Cta } from "@/components/Cta";
import { Faq } from "@/components/Faq";
import { HeroStart } from "@/components/HeroStart";
import { Icon, type IconName } from "@/components/Icon";
import { Photo, PhotoFrame, PhotoNote, PhotoShade } from "@/components/Photo";
import { PriceExplorer } from "@/components/PriceExplorer";
import { Studio } from "@/components/Studio";
import { Title } from "@/components/Title";
import { prices, usd } from "@/lib/packages";
import { homeFaqs } from "@/lib/services";
import { getState, stateGuides } from "@/lib/states";

const agentPoints: { icon: IconName; title: string; text: string }[] = [
  { icon: "pin", title: "An address in your state", text: "Every LLC needs an agent where it is registered. The first year is in every package." },
  { icon: "mail", title: "Notices passed to you", text: "Legal and state mail goes to the agent, so it doesn't arrive at your home." },
  { icon: "repeat", title: "A price that stays visible", text: `The agent renews at ${usd(prices.agentYear)} a year. We remind you first, and you can change agent.` },
];

const phases = [
  { when: "First", title: "You tell us, we check", text: "Name, state and owners. It takes one short form.", items: ["Name searched", "Details reviewed", "You approve the articles"] },
  { when: "Then", title: "The state decides", text: "We file the articles. The state reviews them at its own pace.", items: ["Articles filed", "State fee paid", "Certificate sent to you"] },
  { when: "After approval", title: "Your company gets set up", text: "Tax ID, address and the documents a bank usually asks for.", items: ["EIN requested", "Address ready", "Operating agreement template"] },
];

export default function Home() {
  return (
    <>
      <section className="emboss pt-12 text-center sm:pt-16">
        <div className="wrap">
          <h1 className="rise-1 title-xl">Your US company, filed.<span className="block font-normal text-soft">Every cost on one screen.</span></h1>
          <p className="rise-2 mx-auto mt-5 max-w-xl text-lg text-muted">We prepare and file the paperwork, then arrange the registered agent, tax ID and address. Choose a type and state to see your price.</p>
        </div>
        <HeroStart />
        <Studio />
      </section>

      <section className="band">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Title first="The filing is the start." second="The rest is handled too." />
            <p className="max-w-sm text-muted">Each part works on its own, and most are already inside a package.</p>
          </div>
          <div className="reveal-group mt-10 grid gap-3.5 md:grid-cols-2 lg:grid-cols-4">
            <Feature href="/services/llc-formation" title="Formation" text="We check the name, prepare the articles and file them.">
              <div className="flex h-full flex-col justify-center gap-2 bg-ground p-4">
                <p className="flex items-center gap-2.5 rounded-2xl bg-white p-3 text-[15px] shadow-sm"><Icon name="search" className="size-4.5" />Harbor Lane Studio</p>
                <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-ink px-4 py-3 text-[15px] text-white">No match found in the state list</p>
              </div>
            </Feature>
            <Feature href="/services/ein" title="Tax ID" text="We prepare Form SS-4 and send it to the IRS.">
              <div className="glow h-full p-5"><div className="glass flex h-full flex-col justify-between rounded-[18px] p-4"><span className="text-[15px]">Employer ID number</span><span className="text-[30px] tracking-tight tabular-nums">00-0000000</span></div></div>
            </Feature>
            <Feature href="/services/business-address" title="Business address" text="A US mailing address, shared or only yours.">
              <div className="relative h-full overflow-hidden bg-ground">
                <svg viewBox="0 0 280 190" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden><g stroke="#fff" strokeWidth="15" fill="none"><path d="M-10 48h300M-10 142h300M66-10v210M212-10v210" /><path d="M-10 200L290 10" strokeWidth="9" /></g><circle cx="140" cy="100" r="40" fill="#ffc35c" opacity=".35" /></svg>
                <span className="tile tile-dark absolute top-1/2 left-1/2 -translate-1/2"><Icon name="pin" /></span>
              </div>
            </Feature>
            <Feature href="/services/yearly-renewals" title="Yearly renewals" text="A reminder and the full cost before each deadline.">
              <div className="flex h-full flex-col justify-end gap-2 bg-linear-to-b from-[#f4d692] to-[#ffc35c] p-4">
                <p className="mb-auto flex items-start justify-between"><span className="text-[44px] leading-none tracking-tight">May 1</span><Icon name="bell" /></p>
                <p className="flex items-center justify-between rounded-2xl bg-white/80 p-3 text-[15px]"><span>Florida report</span><span className="tabular-nums">$138.75</span></p>
              </div>
            </Feature>
          </div>
        </div>
      </section>

      <section className="pb-[clamp(56px,7.5vw,104px)]">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="reveal night relative overflow-hidden rounded-[32px] p-4 sm:p-7">
            <Photo id="home-agent" sizes="(min-width: 1024px) 620px, 100vw" />
            <PhotoShade id="home-agent" />
            <div role="img" aria-label="Example of a state notice received by the registered agent and passed to the owner" className="relative rounded-3xl bg-white/7 p-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/.13)] sm:p-6">
              <p className="flex items-center gap-3"><span className="tile bg-honey text-ink"><Icon name="mail" /></span><span><span className="block">Registered agent</span><span className="block text-[14px] text-white/65">Example notice</span></span><span className="ml-auto rounded-full bg-white/12 px-3 py-1 text-[14px]">New</span></p>
              <div className="mt-6 rounded-2xl bg-white p-5 text-ink sm:mr-10">
                <p className="text-[14px] text-muted">From: Secretary of State</p>
                <p className="mt-1 text-xl">Annual report is due</p>
                <div className="mt-4 space-y-2.5" aria-hidden><i className="block h-2 rounded-full bg-ground" /><i className="block h-2 rounded-full bg-ground" /><i className="block h-2 w-2/3 rounded-full bg-ground" /></div>
              </div>
              <p className="mt-3 ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-white/14 px-4 py-3 sm:max-w-xs">Your report is due soon. Review the cost and tell us if you&apos;d like us to file it.</p>
              <div className="mt-6 flex gap-2 text-[15px]"><span className="flex-1 rounded-xl bg-white py-3 text-center text-ink">Review cost</span><span className="flex-1 rounded-xl bg-white/12 py-3 text-center">Not now</span></div>
            </div>
            <PhotoNote id="home-agent" className="relative mt-4" />
          </div>
          <div>
            <Title first="Official mail arrives." second="You hear about it." />
            <ul className="reveal mt-9 space-y-7 border-l border-line pl-7">
              {agentPoints.map((p, i) => (
                <li key={p.title} className={`relative ${i === 0 ? "before:absolute before:inset-y-0 before:-left-[29.5px] before:w-[3px] before:rounded-full before:bg-honey" : ""}`}>
                  <h3 className="flex items-center gap-3 text-xl"><Icon name={p.icon} />{p.title}</h3>
                  <p className="mt-1.5 max-w-md text-muted">{p.text}</p>
                </li>
              ))}
            </ul>
            <Link href="/services/registered-agent" className="btn mt-9">About the agent<Icon name="arrow" className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section className="pb-[clamp(56px,7.5vw,104px)]">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Title first="Three stages," second="and who acts in each" />
            <p className="max-w-sm text-muted">Packages estimate 15 to 25 business days for the filing. An EIN by fax takes around 14 more.</p>
          </div>
          <div className="mt-10 flex items-end justify-between px-1" aria-hidden>{Array.from({ length: 61 }, (_, i) => <i key={i} className={`w-px ${i % 20 === 0 ? "h-5 bg-ink" : "h-2.5 bg-[#b4bab5]"} ${i % 2 ? "max-sm:hidden" : ""}`} />)}</div>
          <ol className="reveal-group mt-4 grid gap-3.5 lg:grid-cols-[1fr_1.25fr_1fr]">
            {phases.map((p, i) => (
              <li key={p.title} className={`flex flex-col p-6 ${i === 1 ? "night rounded-3xl" : "card"}`}>
                <p className={`text-[15px] ${i === 1 ? "text-honey" : "text-muted"}`}>{p.when}</p>
                <h3 className="mt-2 text-[28px] leading-tight tracking-tight">{p.title}</h3>
                <p className={`mt-2 mb-8 max-w-sm ${i === 1 ? "text-white/70" : "text-muted"}`}>{p.text}</p>
                <ul className="mt-auto space-y-2">{p.items.map((t) => <li key={t} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 ${i === 1 ? "bg-white/8" : "bg-ground"}`}><span className={`grid size-5 place-items-center rounded-full ${i === 1 ? "bg-white text-ink" : "bg-ink text-white"}`}><Icon name="check" className="size-3" /></span>{t}</li>)}</ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="packages" className="pb-[clamp(56px,7.5vw,104px)]">
        <div className="wrap">
          <Title first="Four packages." second="State fee already added." className="mb-8" />
          <PriceExplorer />
          <p className="mt-7"><Link href="/pricing" className="link">Compare every feature</Link></p>
        </div>
      </section>

      <section className="pb-[clamp(56px,7.5vw,104px)]">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <Title first="Cheap to form" second="can cost more to keep" />
            <p className="mt-5 max-w-sm text-muted">Five states people often ask about, with the fee to file and the fee that comes back each year.</p>
            <Link href="/states" className="btn btn-light mt-7">All state fees<Icon name="arrow" className="size-4" /></Link>
          </div>
          <ul className="reveal card p-2.5">
            {stateGuides.map((g) => {
              const s = getState(g.code)!;
              return (
                <li key={g.slug}>
                  <Link href={`/states/${g.slug}`} className="grid grid-cols-[46px_1fr_auto] items-center gap-x-4 rounded-2xl p-3 hover:bg-ground sm:grid-cols-[46px_1fr_110px_170px]">
                    <span className="tile bg-ground shadow-none">{s.code}</span><span className="text-lg">{s.name}</span>
                    <span className="text-right tabular-nums">{usd(s.fee)}<span className="block text-[14px] text-muted">to file</span></span>
                    <span className="col-span-2 col-start-2 text-[15px] text-muted sm:col-span-1 sm:col-start-auto sm:text-right sm:text-[17px] sm:text-ink">{g.yearlyShort}<span className="text-[14px] text-muted sm:block">{/^\$/.test(g.yearlyShort) ? " a year" : ""}</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="pb-[clamp(56px,7.5vw,104px)]">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr]"><div className="flex flex-col gap-8"><Title first="Questions" second="people ask first" /><PhotoFrame id="home-owner" sizes="(min-width: 1024px) 430px, 100vw" className="h-80 rounded-3xl" /></div><Faq items={homeFaqs} /></div>
      </section>
      <Cta />
    </>
  );
}

function Feature({ href, title, text, children }: { href: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group block">
      <div className="card h-full p-3 transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
      <div className="h-[190px] overflow-hidden rounded-[18px]">{children}</div>
      <h3 className="mt-5 flex items-center justify-between px-2 text-xl">{title}<Icon name="arrow" className="size-4.5 text-muted transition-transform group-hover:translate-x-1" /></h3>
      <p className="mt-1.5 px-2 pb-3 text-muted">{text}</p>
      </div>
    </Link>
  );
}
