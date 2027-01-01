/** Prices in US dollars, before the state fee. Edit here and every page updates. */
export const prices = {
  ein: 99,
  itin: 297,
  agentYear: 66,
  sharedAddressYear: 33,
  uniqueAddressYear: 73,
  serviceYear: 33,
} as const;

export type PackageId = "essential" | "enhanced" | "elite" | "pro";

export type Package = {
  id: PackageId;
  name: string;
  price: number;
  summary: string;
  days: string;
  /** Yearly mailing address price after the first year. */
  addressRenewal: number;
  highlights: string[];
  recommended?: boolean;
};

export const packages: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 131,
    summary: "The filing, an agent and an address.",
    days: "20 to 25",
    addressRenewal: prices.sharedAddressYear,
    highlights: [
      "Articles prepared and filed",
      "Registered agent for a year",
      "Shared mailing address for a year",
      "Operating agreement template",
    ],
  },
  {
    id: "enhanced",
    name: "Enhanced",
    price: 198,
    summary: "Adds the tax ID most owners need next.",
    days: "20 to 22",
    addressRenewal: prices.sharedAddressYear,
    recommended: true,
    highlights: [
      "Everything in Essential",
      "EIN application to the IRS",
      "EIN confirmation document",
      "Virtual US phone number for a year",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: 293,
    summary: "Your own address and printed papers.",
    days: "18 to 20",
    addressRenewal: prices.uniqueAddressYear,
    highlights: [
      "Everything in Enhanced",
      "Unique mailing address for a year",
      "Printed copy of your documents",
      "Video guide to applying for a bank account",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 440,
    summary: "Priority filing and payment setup guides.",
    days: "15 to 18",
    addressRenewal: prices.uniqueAddressYear,
    highlights: [
      "Everything in Elite",
      "Priority submission",
      "US SIM or eSIM instead of a virtual number",
      "Video guides for card payments and PayPal",
    ],
  },
];

export const renewals = { agent: prices.agentYear, service: prices.serviceYear } as const;

export const extras = [
  {
    id: "ein",
    name: "EIN application",
    price: prices.ein,
    detail: "We send Form SS-4 to the IRS by fax. Already part of Enhanced, Elite and Pro.",
    includedIn: ["enhanced", "elite", "pro"] as PackageId[],
  },
  {
    id: "itin",
    name: "ITIN application",
    price: prices.itin,
    detail: "A personal tax number for owners who can't get a Social Security number.",
    includedIn: [] as PackageId[],
  },
] as const;

export type ExtraId = (typeof extras)[number]["id"];

type Cell = boolean | string;
export const comparison: { group: string; rows: { label: string; cells: [Cell, Cell, Cell, Cell] }[] }[] = [
  {
    group: "Forming the company",
    rows: [
      { label: "Name search, articles and filing", cells: [true, true, true, true] },
      { label: "Certificate of formation", cells: [true, true, true, true] },
      { label: "Priority submission", cells: [false, false, false, true] },
      { label: "Estimated business days", cells: ["20–25", "20–22", "18–20", "15–18"] },
    ],
  },
  {
    group: "Agent, address and phone",
    rows: [
      { label: "Registered agent, first year", cells: [true, true, true, true] },
      { label: "Mailing address, first year", cells: ["Shared", "Shared", "Unique", "Unique"] },
      { label: "US phone number", cells: [false, "Virtual", "Virtual", "SIM or eSIM"] },
    ],
  },
  {
    group: "Tax ID and documents",
    rows: [
      { label: "EIN application and confirmation", cells: [`+$${prices.ein}`, true, true, true] },
      { label: "Operating agreement template", cells: [true, true, true, true] },
      { label: "Banking resolution template", cells: [true, true, true, true] },
      { label: "Printed documents", cells: [false, false, true, true] },
    ],
  },
  {
    group: "Help",
    rows: [
      { label: "Phone and WhatsApp support", cells: [true, true, true, true] },
      { label: "Renewal and deadline alerts", cells: [true, true, true, true] },
      { label: "Bank application video guide", cells: [false, false, true, true] },
      { label: "Card payment and PayPal guides", cells: [false, false, false, true] },
    ],
  },
];

export const getPackage = (id: string | null | undefined) => packages.find((p) => p.id === id);

export const yearlyRenewal = (p: Package) => renewals.agent + p.addressRenewal + renewals.service;

export const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  });
