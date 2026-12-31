/** Everything about the brand lives here. */
export const site = {
  name: "UpFilo",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Form a US LLC online. We prepare and file the paperwork, arrange your registered agent and tax ID, and show next year's cost before you order.",
  email: "hello@example.com",
  supportHours: "12 hours a day, 6 days a week",
} as const;

export const nav = [
  { href: "/pricing", label: "Pricing" },
  { href: "/services", label: "Services" },
  { href: "/states", label: "States" },
  { href: "/about", label: "About" },
];
