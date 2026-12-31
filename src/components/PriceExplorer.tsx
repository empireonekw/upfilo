"use client";

import Link from "next/link";
import { useState } from "react";
import { packages, usd, yearlyRenewal } from "@/lib/packages";
import { getState, states } from "@/lib/states";
import { Check } from "./Check";
import { Icon } from "./Icon";
import { Select } from "./Select";
import { useTween } from "./useTween";

export function PriceExplorer({ initialState = "WY" }: { initialState?: string }) {
  const [code, setCode] = useState(initialState);
  const state = getState(code)!;
  const fee = useTween(state.fee);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          Totals for
          <Select label="Totals for" className="w-full sm:w-80" options={states.map((s) => ({ value: s.code, label: s.name, tag: s.code, note: usd(s.fee) }))} value={code} onChange={setCode} />
        </span>
        <p className="text-muted">Includes the state&apos;s fee of about {usd(state.fee)}</p>
      </div>
      <div className="reveal-group mt-7 grid items-start gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {packages.map((p) => (
          <article key={p.id} className={`flex h-full flex-col p-6 ${p.recommended ? "card" : "pane"}`}>
            <h3 className="flex items-center justify-between text-xl">{p.name}{p.recommended && <span className="chip">With tax ID</span>}</h3>
            <p className="mt-3 text-[50px] leading-none tracking-[-.045em]">{usd(p.price + Math.round(fee))}</p>
            <p className="mt-2 text-[15px] text-muted">{usd(p.price)} package + {usd(state.fee)} state fee</p>
            <Link href={`/start?package=${p.id}&state=${code}`} className={`btn mt-5 ${p.recommended ? "" : "btn-light"}`}>Choose {p.name}<Icon name="arrow" className="size-4" /></Link>
            <ul className="mt-6 space-y-3">{p.highlights.map((h) => <li key={h} className="flex gap-2.5"><Check dark={p.recommended} />{h}</li>)}</ul>
            <p className="mt-auto pt-7 text-[15px] text-muted"><span className="block border-t border-line pt-4">From year two: <span className="text-ink">{usd(yearlyRenewal(p))} a year</span>, plus any state fee{p.id !== "essential" && " and phone renewal"}</span></p>
          </article>
        ))}
      </div>
    </div>
  );
}
