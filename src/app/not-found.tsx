import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap band">
      <h1 className="title-lg">This door doesn&apos;t open</h1>
      <p className="mt-4 text-lg text-muted">The page may have moved, or the address has a typo.</p>
      <Link href="/" className="btn mt-8">Go to the homepage</Link>
    </section>
  );
}
