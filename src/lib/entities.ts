export type EntityId = "llc" | "scorp" | "ccorp" | "nonprofit";

export type Entity = {
  id: EntityId;
  name: string;
  /** Used in sentences, such as "Name your LLC" */
  short: string;
  summary: string;
  designators: string[];
  person: string;
  people: string;
  /** Nonprofits have directors, not owners with a share. */
  hasShares: boolean;
};

const corporate = ["Inc.", "Corp.", "Incorporated", "Corporation"];

export const entities: Entity[] = [
  { id: "llc", name: "LLC", short: "LLC", summary: "Owned by one or more members.", designators: ["LLC", "L.L.C.", "Limited Liability Company"], person: "Owner", people: "owners", hasShares: true },
  { id: "scorp", name: "S-Corporation", short: "corporation", summary: "A corporation that asks the IRS for S status. US citizens and residents only.", designators: corporate, person: "Shareholder", people: "shareholders", hasShares: true },
  { id: "ccorp", name: "C-Corporation", short: "corporation", summary: "Has shareholders and pays its own income tax.", designators: corporate, person: "Shareholder", people: "shareholders", hasShares: true },
  { id: "nonprofit", name: "Nonprofit", short: "nonprofit", summary: "Run by directors for a public purpose.", designators: corporate, person: "Director", people: "directors", hasShares: false },
];

export const getEntity = (id: string | null | undefined) => entities.find((e) => e.id === id);
