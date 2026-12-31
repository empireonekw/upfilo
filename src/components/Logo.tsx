import { site } from "@/lib/site";

/** A filed page with an arrow going up. */
export function Mark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="12" fill="#0d0f0e" />
      <path d="M13.5 8h9L30 15.5v14a2.5 2.5 0 0 1-2.5 2.5h-14a2.5 2.5 0 0 1-2.5-2.5v-19A2.5 2.5 0 0 1 13.5 8z" fill="#fff" />
      <path d="M22.5 8L30 15.5h-5a2.5 2.5 0 0 1-2.5-2.5z" fill="#ffc35c" />
      <path d="M20.5 28v-8.5M16.5 23l4-4 4 4" fill="none" stroke="#0d0f0e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return <span className="flex items-center gap-2.5 text-[21px] font-medium tracking-tight"><Mark />{site.name}</span>;
}
