/** Everything about the brand lives here. */
export const site = {
  name: "UpFilo",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Form a US LLC online. We prepare and file the paperwork, arrange your registered agent and tax ID, and show next year's cost before you order.",
  /** Shown on the contact and privacy pages once you fill it in. */
  email: "" as string,
  phone: { shown: "+1 (505) 575-3870", dial: "+15055753870" },
  address: { street: "8206 Louisiana Blvd NE, Ste A #11335", city: "Albuquerque", state: "NM", zip: "87113", country: "US" },
  supportHours: "12 hours a day, 6 days a week",
} as const;

const { street, city, state, zip } = site.address;
export const addressLines = [street, `${city}, ${state} ${zip}`, "United States"];
export const addressLine = addressLines.join(", ");

export const nav = [
  { href: "/pricing", label: "Pricing" },
  { href: "/services", label: "Services" },
  { href: "/states", label: "States" },
  { href: "/about", label: "About" },
];
