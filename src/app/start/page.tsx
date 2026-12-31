import type { Metadata } from "next";
import { Suspense } from "react";
import { StartFlow } from "@/components/StartFlow";
import { countryName, listCountries } from "@/lib/countries";
import { getSession } from "@/server/auth";
import { draftFor } from "@/server/records";

export const metadata: Metadata = { title: "Start your business", description: "Choose a package and state, then tell us about your company.", robots: { index: false } };

export default async function Start({ searchParams }: PageProps<"/start">) {
  const user = (await getSession())?.user;
  const account = user ? { firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone ?? "", country: countryName(user.country) } : null;
  const draft = user && (await searchParams).resume ? await draftFor(user.id) : null;
  const countries = listCountries().map((c) => ({ value: c.name, label: c.name, tag: c.code }));
  return (
    <Suspense fallback={<p className="wrap band text-lg">Loading your order…</p>}>
      <StartFlow account={account} countries={countries} draft={draft} />
    </Suspense>
  );
}
