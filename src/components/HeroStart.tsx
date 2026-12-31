"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { entities, type EntityId } from "@/lib/entities";
import { states } from "@/lib/states";
import { usd } from "@/lib/packages";
import { Icon } from "./Icon";
import { Select } from "./Select";

const stateOptions = states.map((s) => ({ value: s.code, label: s.name, tag: s.code }));
const llcOptions = states.map((s) => ({ value: s.code, label: s.name, tag: s.code, note: usd(s.fee) }));

/** Homepage opening: both choices are carried into the order. */
export function HeroStart() {
  const router = useRouter();
  const [entity, setEntity] = useState<EntityId>("llc");
  const [state, setState] = useState("");
  const [missing, setMissing] = useState(false);

  return (
    <form
      noValidate
      className="rise-3 relative z-20 mx-auto mt-9 w-[calc(100%-32px)] max-w-3xl text-left"
      onSubmit={(e) => {
        e.preventDefault();
        if (state) return router.push(`/start?${new URLSearchParams({ entity, state })}`);
        setMissing(true);
        document.getElementById("hero-state")?.focus();
      }}
    >
      <div className="grid gap-2 rounded-[24px] bg-white p-2 shadow-card md:grid-cols-[1fr_1.25fr_auto]">
        <div className="rounded-[18px] bg-ground/70 px-1 pt-2.5 pb-1">
          <label htmlFor="hero-entity" className="block px-3 text-[14px] text-muted">Business type</label>
          <Select id="hero-entity" label="Business type" options={entities.map((e) => ({ value: e.id, label: e.name }))} value={entity} onChange={(v) => setEntity(v as EntityId)} className="[&>button]:min-h-10 [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-3 [&>button]:py-1 [&>button]:text-lg" />
        </div>
        <div className="rounded-[18px] bg-ground/70 px-1 pt-2.5 pb-1">
          <label htmlFor="hero-state" className="block px-3 text-[14px] text-muted">State</label>
          <Select id="hero-state" label="State" placeholder="Choose a state" options={entity === "llc" ? llcOptions : stateOptions} value={state} onChange={(v) => { setState(v); setMissing(false); }} invalid={missing} describedBy={missing ? "hero-state-error" : undefined} className="[&>button]:min-h-10 [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-3 [&>button]:py-1 [&>button]:text-lg" />
        </div>
        <button className="btn min-h-[60px] rounded-[18px] px-7 text-lg">Start my business<Icon name="arrow" className="size-4.5" /></button>
      </div>
      {missing && <p id="hero-state-error" role="alert" className="mt-3 text-center font-medium text-error">Choose a state to continue.</p>}
    </form>
  );
}
