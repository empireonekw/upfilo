import { getEntity, type EntityId } from "./entities";
import { extras, getPackage, usd, yearlyRenewal, type ExtraId, type PackageId } from "./packages";
import { getState } from "./states";

export const MAX_OWNERS = 10;

/** The activity groups on IRS Form SS-4, in plain words. */
export const industries = [
  "Accommodation and food", "Construction", "Finance and insurance", "Health care and social assistance", "Manufacturing",
  "Online services and software", "Professional services", "Real estate", "Rental and leasing", "Retail and online sales",
  "Transportation and warehousing", "Wholesale", "Something else",
];

export type Owner = {
  firstName: string; lastName: string; country: string; street: string; city: string; region: string; postal: string;
  /** US citizen or US tax resident */
  usPerson: "" | "yes" | "no";
  percent: string;
};

export type Order = {
  entity: EntityId;
  packageId: PackageId;
  state: string;
  name: string;
  designator: string;
  backupName: string;
  backupName2: string;
  industry: string;
  purpose: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  owners: Owner[];
  addressChoice: "ours" | "own";
  street: string;
  city: string;
  region: string;
  postal: string;
  addressCountry: string;
  extras: ExtraId[];
  agreeDetails: boolean;
  agreeRenewal: boolean;
};

export const emptyOwner: Owner = { firstName: "", lastName: "", country: "", street: "", city: "", region: "", postal: "", usPerson: "", percent: "" };

export const emptyOrder: Order = {
  entity: "llc", packageId: "enhanced", state: "WY", name: "", designator: "LLC", backupName: "", backupName2: "", industry: "", purpose: "",
  firstName: "", lastName: "", email: "", phone: "", country: "", owners: [{ ...emptyOwner, percent: "100" }],
  addressChoice: "ours", street: "", city: "", region: "", postal: "", addressCountry: "", extras: [],
  agreeDetails: false, agreeRenewal: false,
};

/** Our state fees are for LLCs. Other entities get theirs confirmed, so the amount is null. */
export function priceOrder(o: Pick<Order, "packageId" | "state" | "extras" | "entity">) {
  const pkg = getPackage(o.packageId);
  const state = getState(o.state);
  if (!pkg || !state) return null;
  const chosen = extras.filter((e) => o.extras.includes(e.id) && !e.includedIn.includes(pkg.id));
  const lines: { label: string; amount: number | null }[] = [
    { label: `${pkg.name} package`, amount: pkg.price },
    { label: `${state.name} filing fee`, amount: o.entity === "llc" ? state.fee : null },
    ...chosen.map((e) => ({ label: e.name, amount: e.price })),
  ];
  return { pkg, state, lines, feeKnown: o.entity === "llc", total: lines.reduce((n, l) => n + (l.amount ?? 0), 0), yearly: yearlyRenewal(pkg) };
}

/** Keys match the field ids on the form, such as "name" or "owners.0.city". */
export type Errors = Record<string, string | undefined>;

export const stepFields: (keyof Order)[][] = [
  ["entity", "state", "packageId"],
  ["name", "designator", "backupName", "backupName2", "industry", "purpose"],
  ["firstName", "lastName", "email", "phone", "country"],
  ["owners"],
  ["addressChoice", "street", "city", "region", "postal", "addressCountry"],
  ["extras"],
  ["agreeDetails", "agreeRenewal"],
];

export const errorsFor = (all: Errors, step: number): Errors =>
  Object.fromEntries(Object.entries(all).filter(([k, v]) => v && (stepFields[step] as string[]).includes(k.split(".")[0])));

/** Shared by the form and the server, so both apply the same rules. */
export function validate(o: Order): Errors {
  const e: Errors = {};
  const need = (key: string, value: string, msg: string, max = 100) => {
    if (!value.trim()) e[key] = msg;
    else if (value.length > max) e[key] = `Keep this under ${max} characters.`;
  };
  const entity = getEntity(o.entity);
  if (!entity) e.entity = "Choose a business type.";
  if (!getPackage(o.packageId)) e.packageId = "Choose a package.";
  if (!getState(o.state)) e.state = "Choose a state.";

  need("name", o.name, "Enter the name you want for your company.");
  if (!e.name && /\b(l\.?l\.?c\.?|limited liability company|inc\.?|incorporated|corp\.?|corporation)\s*$/i.test(o.name.trim()))
    e.name = "Leave out the ending. You choose it in the next box.";
  if (entity && !entity.designators.includes(o.designator)) e.designator = "Choose an ending.";
  for (const k of ["backupName", "backupName2"] as const) if (o[k].length > 100) e[k] = "Keep this under 100 characters.";
  if (!industries.includes(o.industry)) e.industry = "Choose the closest match.";
  need("purpose", o.purpose, "Say in a few words what the company will do.", 300);

  need("firstName", o.firstName, "Enter your first name.");
  need("lastName", o.lastName, "Enter your last name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email) || o.email.length > 200) e.email = "Enter an email address like name@example.com.";
  if (!/^\+?[\d\s().-]{7,20}$/.test(o.phone)) e.phone = "Enter a phone number with its country code.";
  need("country", o.country, "Choose the country you live in.");

  if (!o.owners.length || o.owners.length > MAX_OWNERS) e.owners = `Add between 1 and ${MAX_OWNERS} people.`;
  o.owners.forEach((p, i) => {
    const at = (k: keyof Owner) => `owners.${i}.${k}`;
    need(at("firstName"), p.firstName, "Enter a first name.");
    need(at("lastName"), p.lastName, "Enter a last name.");
    need(at("street"), p.street, "Enter a street address.", 150);
    need(at("city"), p.city, "Enter a city.");
    need(at("country"), p.country, "Choose a country.");
    if (p.region.length > 100) e[at("region")] = "Keep this under 100 characters.";
    if (p.postal.length > 20) e[at("postal")] = "Keep this under 20 characters.";
    if (!p.usPerson) e[at("usPerson")] = "Choose yes or no.";
    else if (o.entity === "scorp" && p.usPerson === "no") e[at("usPerson")] = "S-Corporation shareholders must be US citizens or residents. An LLC or C-Corporation doesn't have this rule.";
    if (entity?.hasShares && !(/^\d{1,3}(\.\d{1,2})?$/.test(p.percent) && +p.percent > 0 && +p.percent <= 100)) e[at("percent")] = "Enter a number from 0.01 to 100.";
  });
  if (entity?.hasShares && !e.owners && !o.owners.some((_, i) => e[`owners.${i}.percent`])) {
    const sum = o.owners.reduce((n, p) => n + Number(p.percent), 0);
    if (Math.abs(sum - 100) > 0.011) e.owners = `Shares must add up to 100%. They add up to ${Math.round(sum * 100) / 100}% now.`;
  }

  if (o.addressChoice === "own") {
    need("street", o.street, "Enter a street address.", 150);
    if (!e.street && /\bp\.?\s*o\.?\s*box\b/i.test(o.street)) e.street = "Use a street address. States don't accept a PO box here.";
    need("city", o.city, "Enter a city.");
    need("addressCountry", o.addressCountry, "Choose a country.");
    if (o.region.length > 100) e.region = "Keep this under 100 characters.";
    if (o.postal.length > 20) e.postal = "Keep this under 20 characters.";
  }
  if (!o.agreeDetails) e.agreeDetails = "Confirm your details to continue.";
  if (!o.agreeRenewal) e.agreeRenewal = "Confirm you have seen the renewal prices.";
  return e;
}

/** Turns unknown input into an Order, dropping anything unexpected. Also reads orders saved before owners had details. */
export function parseOrder(input: unknown): Order | null {
  if (typeof input !== "object" || input === null) return null;
  const src = input as Record<string, unknown>;
  const text = (from: Record<string, unknown>, k: string) => (typeof from[k] === "string" ? (from[k] as string).trim().slice(0, 1000) : "");
  const str = (k: string) => text(src, k);
  const wanted = Array.isArray(src.extras) ? src.extras : [];
  const people = Array.isArray(src.owners) ? src.owners.filter((p): p is Record<string, unknown> => typeof p === "object" && p !== null).slice(0, MAX_OWNERS + 1) : [];
  return {
    entity: getEntity(str("entity"))?.id ?? "llc",
    packageId: str("packageId") as PackageId, state: str("state"), name: str("name"), designator: str("designator"),
    backupName: str("backupName"), backupName2: str("backupName2"), industry: str("industry"), purpose: str("purpose"),
    firstName: str("firstName"), lastName: str("lastName"), email: str("email"), phone: str("phone"), country: str("country"),
    owners: people.map((p) => ({
      firstName: text(p, "firstName"), lastName: text(p, "lastName"), country: text(p, "country"), street: text(p, "street"), city: text(p, "city"),
      region: text(p, "region"), postal: text(p, "postal"), percent: text(p, "percent"), usPerson: p.usPerson === "yes" || p.usPerson === "no" ? p.usPerson : "",
    })),
    addressChoice: src.addressChoice === "own" ? "own" : "ours",
    street: str("street"), city: str("city"), region: str("region"), postal: str("postal"), addressCountry: str("addressCountry"),
    extras: extras.map((x) => x.id).filter((id) => wanted.includes(id)),
    agreeDetails: src.agreeDetails === true, agreeRenewal: src.agreeRenewal === true,
  };
}

export { usd };
