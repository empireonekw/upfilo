"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { packages, prices, usd, yearlyRenewal } from "@/lib/packages";
import { getState, stateGuides } from "@/lib/states";
import { Icon, type IconName } from "./Icon";
import { useTween } from "./useTween";

const YEARS = [1, 2, 3, 4, 5];

/** A working five-year cost panel for LLCs. */
export function Studio() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pkgId, setPkgId] = useState(packages[1].id);
  const [code, setCode] = useState("WY");
  const [year, setYear] = useState(3);

  const clean = name.trim().replace(/[\s,]+(l\.?l\.?c\.?)$/i, "");
  const company = `${clean || "Your company"} LLC`;
  const initials = (clean || "Your company").split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "Y";
  const pkg = packages.find((p) => p.id === pkgId)!;
  const guide = stateGuides.find((g) => g.code === code)!;
  const state = getState(code)!;
  const today = pkg.price + state.fee;
  const yearly = yearlyRenewal(pkg) + guide.yearlyFee;
  const after = (y: number) => today + yearly * (y - 1);
  // Costs up to $1,400 share one scale, so cheaper choices look cheaper. Dearer ones fill the chart.
  const shownToday = useTween(today);
  const shownYearly = useTween(yearly);
  const drawn = (y: number) => shownToday + shownYearly * (y - 1);
  const scale = (y: number) => (drawn(y) / Math.max(drawn(5), 1400)) * 128;
  const at = (y: number) => ((y - 0.5) / 5) * 100;

  const go = () => {
    const q = new URLSearchParams({ package: pkgId, state: code });
    if (clean) q.set("name", clean);
    router.push(`/start?${q}`);
  };

  const steps: { icon: IconName; title: string; note: string; tag: string }[] = [
    { icon: "search", title: "Name search", note: `Checked with ${state.name}`, tag: "Included" },
    { icon: "file", title: "Articles filed", note: `About ${pkg.days} business days`, tag: "Included" },
    { icon: "id", title: "EIN from the IRS", note: "After the state approves", tag: pkgId === "essential" ? `+${usd(prices.ein)}` : "Included" },
  ];

  return (
    <>
      <div className="rise wrap mt-12 text-left">
        <div className="glow rounded-[36px] p-2 shadow-[0_40px_80px_-40px_rgb(96_110_90/.7)] sm:p-3">
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 pb-3 sm:px-3">
            <h2 className="text-lg">What your LLC costs</h2>
            <div className="flex flex-wrap gap-1 rounded-2xl bg-white/35 p-1 shadow-[inset_0_0_0_1px_rgb(255_255_255/.6)]" role="group" aria-label="State">
              {stateGuides.map((g) => (
                <button key={g.code} type="button" aria-pressed={g.code === code} onClick={() => setCode(g.code)} className={`min-h-10 rounded-xl px-3.5 text-[15px] transition-colors ${g.code === code ? "bg-white shadow-sm" : "text-[#4a504d] hover:text-ink"}`}>{getState(g.code)!.name}</button>
              ))}
            </div>
          </div>

          <div className="grid gap-2 lg:grid-cols-[290px_minmax(0,1fr)_320px]">
            {/* packages */}
            <div className="glass order-2 flex flex-col p-3 lg:order-none lg:row-span-2" role="group" aria-label="Package">
              <p className="px-2 pt-1.5 pb-3 text-[15px] text-[#4a504d]">Packages</p>
              <div className="grid flex-1 auto-rows-fr gap-2">
                {packages.map((p) => {
                  const on = p.id === pkgId;
                  return (
                    <button key={p.id} type="button" aria-pressed={on} onClick={() => setPkgId(p.id)} className={`flex w-full items-center gap-3 rounded-[18px] p-2.5 text-left transition ${on ? "bg-white shadow-card" : "row hover:bg-white/80"}`}>
                      <span className={`tile ${on ? "tile-dark" : ""}`}>{p.name.slice(0, 2)}</span>
                      <span className="min-w-0 flex-1"><span className="block">{p.name}</span><span className="block text-[14px] text-[#565d59]">{p.days} days</span></span>
                      <span className="pr-1.5 tabular-nums">{usd(p.price)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="px-2 pt-4 pb-1 text-[14px] text-[#4a504d]">{pkg.summary} Times are estimates in business days.</p>
            </div>

            {/* chart */}
            <div className="glass order-1 overflow-hidden lg:order-none lg:col-span-2">
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1 px-5 pt-5">
                <p className="w-full text-[15px] text-[#4a504d]">Total after five years in {state.name}</p>
                <p className="text-[56px] leading-none tracking-[-.045em] tabular-nums"><span aria-hidden>{usd(Math.round(drawn(5)))}</span><span className="sr-only" aria-live="polite">{usd(after(5))}</span></p>
                <span className="chip mb-1.5">{usd(yearly)} a year from year two</span>
              </div>
              <div className="relative mt-3 h-[190px]">
                <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
                  {Array.from({ length: 100 }, (_, i) => {
                    const h = scale(Math.floor(i / 20) + 1);
                    return <rect key={i} x={i * 5 + 1.2} width="2.4" y={150 - h} height={h} fill="#fff" opacity={Math.floor(i / 20) + 1 === year ? 0.95 : 0.55} style={{ transition: "opacity .3s" }} />;
                  })}
                  <polyline points={[`0,${150 - scale(1) + 6}`, ...YEARS.map((y) => `${at(y) * 5},${150 - scale(y)}`), `500,${150 - scale(5) - 3}`].join(" ")} fill="none" stroke="#e39a1f" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </svg>
                <span className="absolute w-[1.5px] bg-ink transition-[left] duration-300 ease-out" style={{ left: `${at(year)}%`, bottom: 0, height: `${(scale(year) / 150) * 100 + 14}%` }} />
                <span className="absolute size-3 -translate-x-[5.5px] translate-y-1/2 rounded-full border-[3px] border-[#e39a1f] bg-white transition-[left] duration-300 ease-out" style={{ left: `${at(year)}%`, bottom: `${(scale(year) / 150) * 100}%` }} />
                <p className={`absolute whitespace-nowrap transition-[left] duration-300 ease-out ${year > 3 ? "-translate-x-[calc(100%+10px)] text-right" : "translate-x-2.5"}`} style={{ left: `${at(year)}%`, bottom: `${(scale(year) / 150) * 100 + 5}%` }}>
                  <span className="rounded-lg bg-white/70 px-2 py-0.5">{usd(after(year))} by year {year}</span>
                </p>
              </div>
              <div className="grid grid-cols-5 bg-white/50" role="group" aria-label="Year">
                {YEARS.map((y) => <button key={y} type="button" aria-pressed={y === year} onClick={() => setYear(y)} onMouseEnter={() => setYear(y)} className={`min-h-11 text-[15px] -outline-offset-2 ${y === year ? "bg-white" : "text-[#565d59]"}`}>Year {y}</button>)}
              </div>
            </div>

            {/* what happens */}
            <div className="glass order-3 p-3 lg:order-none">
              <p className="flex items-center justify-between px-2 pt-1.5 pb-3">What we do first<span className="text-[14px] text-[#565d59]">{pkg.name}</span></p>
              <ul className="space-y-2">
                {steps.map((s) => (
                  <li key={s.title} className="row flex items-center gap-3 p-2.5">
                    <span className="tile"><Icon name={s.icon} /></span>
                    <span className="min-w-0 flex-1"><span className="block">{s.title}</span><span className="block text-[14px] text-[#565d59]">{s.note}</span></span>
                    <span className={s.tag === "Included" ? "pr-2 text-[14px] text-[#565d59]" : "chip"}>{s.tag}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* company */}
            <div className="glass order-4 flex flex-col p-3 lg:order-none">
              <div className="flex items-center gap-3.5 p-1">
                <span className="tile tile-dark size-16 rounded-[20px] text-2xl">{initials}</span>
                <span className="min-w-0"><span className="block text-xl leading-tight break-words">{company}</span><span className="block text-[14px] text-[#565d59]">{state.name}</span></span>
              </div>
              <label className="mt-3 block">
                <span className="sr-only">Company name</span>
                <input className="field min-h-11 border-transparent bg-white/75 py-2" value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder="Type your company name" autoComplete="off" name="name" />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <p className="row p-3.5"><span className="block text-[14px] text-[#565d59]">Due today</span><span className="text-[27px] leading-tight tracking-tight tabular-nums">{usd(Math.round(shownToday))}</span></p>
                <p className="row p-3.5"><span className="block text-[14px] text-[#565d59]">State&apos;s part</span><span className="text-[27px] leading-tight tracking-tight tabular-nums">{usd(state.fee)}</span></p>
              </div>
              <button type="button" className="btn mt-2 lg:mt-auto" onClick={go}>Start with {pkg.name}<Icon name="arrow" className="size-4" /></button>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-[15px] text-muted">State fees are estimates for a small LLC. Extras and phone renewal are not included. <a href="#packages" className="link">See all states</a></p>
      </div>
    </>
  );
}
