/** `title` prints in black and `second` continues it in grey. */
export function PageHead({ title, second, children }: { title: string; second?: string; children: React.ReactNode }) {
  return (
    <section className="emboss">
      <div className="wrap pt-14 pb-12 text-center sm:pt-20">
        <h1 className="rise-1 mx-auto max-w-[22ch] text-[clamp(36px,5vw,62px)] leading-[1.05] font-medium tracking-[-.035em]">{title}{second && <span className="block font-normal text-soft">{second}</span>}</h1>
        <div className="rise-2 mx-auto mt-5 max-w-2xl text-lg text-muted">{children}</div>
      </div>
    </section>
  );
}
