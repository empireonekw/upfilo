import Link from "next/link";
import { Icon } from "./Icon";

export function Cta({ title = "Ready when you are.", href = "/start" }: { title?: string; href?: string }) {
  return (
    <section className="wrap pb-16">
      <div className="reveal glow rounded-[32px] p-2.5 sm:p-4">
        <div className="glass flex flex-col items-start justify-between gap-8 p-7 sm:p-12 lg:flex-row lg:items-end">
          <h2 className="title-lg">{title}<span className="block text-[#565d59]">See the full price first.</span></h2>
          <Link href={href} className="btn min-h-14 px-7 text-lg">Start my LLC<Icon name="arrow" /></Link>
        </div>
      </div>
    </section>
  );
}
