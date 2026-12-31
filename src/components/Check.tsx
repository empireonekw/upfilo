export function Check({ dark = false }: { dark?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="mt-[3px] size-[19px] shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="10" cy="10" r="9" fill={dark ? "#0d0f0e" : "none"} stroke="#0d0f0e" strokeWidth="1.3" />
      <path d="M6.3 10.3l2.6 2.6 4.9-5.3" stroke={dark ? "#fff" : "#0d0f0e"} strokeWidth="1.6" />
    </svg>
  );
}
