import type { Metadata } from "next";
import { PageTitle } from "@/components/account/bits";
import { PasswordForm, ProfileForm } from "@/components/auth/AccountForms";
import { listCountries } from "@/lib/countries";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const user = await requireUser("/account/settings");
  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid items-start gap-3.5 xl:grid-cols-[1.35fr_1fr]">
        <section className="card p-6 sm:p-8"><h2 className="title-md mb-5">Your details</h2><ProfileForm email={user.email} countries={listCountries()} initial={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? "", country: user.country }} /></section>
        <section className="card p-6 sm:p-8"><h2 className="title-md mb-5">Password</h2><PasswordForm /></section>
      </div>
    </>
  );
}
