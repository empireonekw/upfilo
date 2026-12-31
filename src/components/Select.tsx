"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./Icon";

export type Option = { value: string; label: string; /** Short code in the tile */ tag?: string; /** Right-hand detail, such as a price */ note?: string };

type Props = {
  id?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  /** Read out by screen readers. Matches the visible label. */
  label: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

/** The site's dropdown. Lists longer than eight get a search box. */
export function Select({ id, options, value, onChange, label, placeholder = "Choose one", invalid, describedBy, className = "" }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-option-${i}`;
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<HTMLElement | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const searchable = options.length > 8;
  const selected = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const matches = q
    ? options
        .filter((o) => o.label.toLowerCase().includes(q) || o.tag?.toLowerCase() === q)
        .sort((a, b) => Number(b.label.toLowerCase().startsWith(q)) - Number(a.label.toLowerCase().startsWith(q)))
    : options;

  useEffect(() => {
    if (!open) return;
    focusTarget.current?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open || !list.current) return;
    const el = list.current.children[active] as HTMLElement | undefined;
    if (!el) return;
    // Scroll the list only, never the page behind it.
    const box = list.current;
    if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 6;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 6;
  }, [open, active, query]);

  function show() {
    const r = trigger.current!.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    setUp(below < 340 && r.top - 80 > below);
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function hide() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function pick(o: Option | undefined) {
    if (!o) return;
    onChange(o.value);
    hide();
  }

  function onKey(e: KeyboardEvent) {
    const last = matches.length - 1;
    const move = (to: number) => { e.preventDefault(); setActive(Math.max(0, Math.min(last, to))); };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "PageDown") move(active + 6);
    else if (e.key === "PageUp") move(active - 6);
    else if (e.key === "Home" && !searchable) move(0);
    else if (e.key === "End" && !searchable) move(last);
    else if (e.key === "Enter" || (e.key === " " && !searchable)) { e.preventDefault(); pick(matches[active]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); }
    else if (e.key === "Tab") setOpen(false);
    else if (!searchable && e.key.length === 1) {
      typed.current = { text: (e.timeStamp - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: e.timeStamp };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    }
  }

  const activeId = matches.length ? optionId(active) : undefined;

  return (
    <div ref={root} className={`relative ${open ? "z-30" : ""} ${className}`} onBlur={(e) => { if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false); }}>
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${selected?.label ?? placeholder}${selected?.note ? `, ${selected.note}` : ""}`}
        aria-describedby={describedBy}
        data-invalid={invalid || undefined}
        className={`field flex items-center gap-3 text-left data-invalid:border-error ${selected?.tag ? "pl-2" : ""} ${open ? "border-ink" : ""}`}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); show(); } }}
      >
        {selected?.tag && <span className="tile size-9 rounded-[10px] bg-ground text-[14px] shadow-none">{selected.tag}</span>}
        <span className={`min-w-0 flex-1 truncate ${selected ? "" : "text-[#747a76]"}`}>{selected?.label ?? placeholder}</span>
        {selected?.note && <span className="text-muted tabular-nums">{selected.note}</span>}
        <svg viewBox="0 0 24 24" className={`size-5 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 10l5 5 5-5" /></svg>
      </button>

      {open && (
        <div className={`${up ? "pop-up bottom-[calc(100%+8px)]" : "pop-down top-[calc(100%+8px)]"} absolute left-0 w-full min-w-60 overflow-hidden rounded-[20px] bg-white p-1.5 shadow-[0_0_0_1px_rgb(13_15_14/.07),0_24px_50px_-14px_rgb(13_15_14/.35)]`} onKeyDown={onKey}>
          {searchable && (
            <div className="mb-1.5 flex items-center gap-2.5 rounded-[14px] bg-ground px-3.5 has-focus-visible:shadow-[inset_0_0_0_1.5px_#0d0f0e]">
              <Icon name="search" className="size-4.5 text-muted" />
              <input ref={(el) => { focusTarget.current = el; }} role="combobox" aria-expanded aria-controls={listId} aria-autocomplete="list" aria-activedescendant={activeId} aria-label={`Search ${label.toLowerCase()}`} value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} placeholder="Search" autoComplete="off" spellCheck={false} className="min-h-11 w-full bg-transparent outline-none! placeholder:text-[#6b716d]" />
            </div>
          )}
          <ul ref={(el) => { list.current = el; if (!searchable) focusTarget.current = el; }} id={listId} role="listbox" aria-label={label} tabIndex={-1} aria-activedescendant={searchable ? undefined : activeId} className="slim-scroll relative max-h-[272px] overflow-y-auto overscroll-contain outline-none!">
            {matches.map((o, i) => {
              const on = o.value === value;
              return (
                <li key={o.value} id={optionId(i)} role="option" aria-selected={on} onClick={() => pick(o)} onPointerMove={() => { if (active !== i) setActive(i); }} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] p-1.5 pr-3 ${o.tag ? "" : "pl-3.5"} ${i === active ? "bg-ground" : ""}`}>
                  {o.tag && <span className={`tile size-9 rounded-[10px] text-[14px] shadow-none ${on ? "tile-dark" : i === active ? "bg-white" : "bg-ground"}`}>{o.tag}</span>}
                  <span className="min-w-0 flex-1">{o.label}</span>
                  {o.note && <span className="text-muted tabular-nums">{o.note}</span>}
                  <Icon name="check" className={`size-4.5 ${on ? "" : "invisible"}`} />
                </li>
              );
            })}
          </ul>
          {!matches.length && <p className="px-3.5 py-4 text-muted" role="status">Nothing matches “{query.trim()}”.</p>}
        </div>
      )}
    </div>
  );
}
