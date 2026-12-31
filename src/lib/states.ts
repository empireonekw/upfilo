/**
 * Estimated state filing fees for a new LLC, collected in December 2026.
 * `check: true` means sources disagreed. Confirm every fee on the state's own
 * website before taking orders; states change them without much notice.
 */
export type State = { code: string; name: string; fee: number; check?: boolean };

const rows: [string, string, number, true?][] = [
  ["AL", "Alabama", 200, true], ["AK", "Alaska", 250], ["AZ", "Arizona", 50, true], ["AR", "Arkansas", 45],
  ["CA", "California", 70], ["CO", "Colorado", 50], ["CT", "Connecticut", 120], ["DE", "Delaware", 110, true],
  ["DC", "District of Columbia", 99], ["FL", "Florida", 125], ["GA", "Georgia", 110, true], ["HI", "Hawaii", 51],
  ["ID", "Idaho", 100], ["IL", "Illinois", 150], ["IN", "Indiana", 95], ["IA", "Iowa", 50], ["KS", "Kansas", 85],
  ["KY", "Kentucky", 40], ["LA", "Louisiana", 100, true], ["ME", "Maine", 175], ["MD", "Maryland", 100, true],
  ["MA", "Massachusetts", 520], ["MI", "Michigan", 50], ["MN", "Minnesota", 155], ["MS", "Mississippi", 50],
  ["MO", "Missouri", 50], ["MT", "Montana", 35], ["NE", "Nebraska", 100], ["NV", "Nevada", 425],
  ["NH", "New Hampshire", 100], ["NJ", "New Jersey", 125, true], ["NM", "New Mexico", 50], ["NY", "New York", 200],
  ["NC", "North Carolina", 125], ["ND", "North Dakota", 135], ["OH", "Ohio", 99], ["OK", "Oklahoma", 100],
  ["OR", "Oregon", 100], ["PA", "Pennsylvania", 125], ["RI", "Rhode Island", 150], ["SC", "South Carolina", 110, true],
  ["SD", "South Dakota", 150], ["TN", "Tennessee", 300], ["TX", "Texas", 300], ["UT", "Utah", 59],
  ["VT", "Vermont", 155, true], ["VA", "Virginia", 100], ["WA", "Washington", 200], ["WV", "West Virginia", 100],
  ["WI", "Wisconsin", 130], ["WY", "Wyoming", 100],
];

export const states: State[] = rows.map(([code, name, fee, check]) => ({ code, name, fee, check }));
export const getState = (code: string | null | undefined) => states.find((s) => s.code === code);

export type StateGuide = {
  slug: string;
  code: string;
  lead: string;
  yearly: string;
  yearlyShort: string;
  /** Yearly state fee used in the five-year estimate, for a small LLC. */
  yearlyFee: number;
  due: string;
  points: { title: string; text: string }[];
};

export const stateGuides: StateGuide[] = [
  {
    slug: "wyoming",
    code: "WY",
    yearlyFee: 60,
    lead: "Wyoming keeps yearly costs low. Most small LLCs pay the state's $60 minimum each year.",
    yearlyShort: "$60 minimum",
    yearly: "$60 minimum. Above $300,000 of assets in Wyoming, it is 0.0002 of their value.",
    due: "First day of the month your LLC was formed, every year",
    points: [
      { title: "You file even with no income", text: "The annual report is based on assets in Wyoming, not on sales. A quiet year still needs a report." },
      { title: "Living elsewhere changes the sum", text: "If you run the business from another state, that state may ask you to register there and pay its fees too." },
    ],
  },
  {
    slug: "delaware",
    code: "DE",
    yearlyFee: 400,
    lead: "Delaware is a familiar choice for companies that plan to raise money. It costs more to keep each year.",
    yearlyShort: "$400",
    yearly: "A flat $400 LLC tax. It was $300 until a 2026 law raised it.",
    due: "June 1 every year",
    points: [
      { title: "The tax is flat", text: "You owe the same amount whether the LLC earned nothing or a great deal." },
      { title: "It is billed a year behind", text: "Tax for 2026 is due on June 1, 2027. Put the date in your calendar when you form." },
    ],
  },
  {
    slug: "texas",
    code: "TX",
    yearlyFee: 0,
    lead: "Texas charges more to form and nothing for a yearly LLC report fee. Franchise tax applies once revenue passes a set limit.",
    yearlyShort: "No yearly report fee",
    yearly: "No annual report fee. Franchise tax applies to larger companies, and an information report may still be due.",
    due: "May 15 for franchise tax and information reports",
    points: [
      { title: "The higher cost comes first", text: "The $300 filing fee is among the higher ones in the country, so compare first-year and later costs." },
      { title: "No fee can still mean a form", text: "Many LLCs owe no franchise tax but still have a report to send." },
    ],
  },
  {
    slug: "florida",
    code: "FL",
    yearlyFee: 138.75,
    lead: "Florida has a moderate filing fee and a strict yearly deadline.",
    yearlyShort: "$138.75",
    yearly: "$138.75 for the annual report.",
    due: "Between January 1 and May 1 every year",
    points: [
      { title: "Late costs $400", text: "The state adds a $400 late fee after May 1 and says it can't waive it." },
      { title: "The date never moves", text: "Every LLC shares the May 1 deadline, whatever month it was formed in." },
    ],
  },
  {
    slug: "new-mexico",
    code: "NM",
    yearlyFee: 0,
    lead: "New Mexico is one of the cheapest states to form in and to keep an LLC in.",
    yearlyShort: "No yearly report",
    yearly: "New Mexico does not ask LLCs for an annual report.",
    due: "Nothing due to the Secretary of State each year",
    points: [
      { title: "No report does not mean no tax", text: "Federal and state tax filings can still apply. Ask an accountant about your own case." },
      { title: "You still need an agent", text: "An LLC must keep a registered agent in New Mexico for as long as it exists." },
    ],
  },
];
