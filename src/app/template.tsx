import { RevealOnScroll } from "@/components/RevealOnScroll";

/** Remounts on every navigation, which replays the short page entrance. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}<RevealOnScroll /></div>;
}
