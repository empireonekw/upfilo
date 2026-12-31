import { packages, prices, usd } from "./packages";

export type Service = {
  slug: string;
  name: string;
  price: string;
  short: string;
  answer: string;
  get: string[];
  steps: string[];
  good: string;
  faqs: { q: string; a: string }[];
};

export const services: Service[] = [
  {
    slug: "llc-formation",
    name: "LLC formation",
    price: `From ${usd(packages[0].price)} plus the state fee`,
    short: "We check the name, prepare the articles and file them with the state.",
    answer: "To form an LLC, you file articles of organization with a state and pay its fee. We prepare the form from your answers, check it and send it in.",
    get: ["Name search in your state", "Articles prepared and filed", "Certificate of formation", "Operating agreement template", "Digital copies of every document"],
    steps: ["Choose a state and package", "Tell us the company name and owners", "Check the details and approve them", "We file and send you the state's decision"],
    good: "Approval is the state's decision. If it rejects a name or detail, we tell you why and what to change.",
    faqs: [
      { q: "Can I form an LLC if I live outside the US?", a: "Yes. States generally don't require LLC owners to be US citizens or residents. Tax filings differ for foreign owners, so speak to a US accountant early." },
      { q: "Which state should I choose?", a: "If you work from one US state, forming there is often simplest. We can show you costs, but we can't give legal advice on which state is best for you." },
    ],
  },
  {
    slug: "registered-agent",
    name: "Registered agent",
    price: `First year included, then ${usd(prices.agentYear)} a year`,
    short: "A person or company in your state who accepts legal and state mail.",
    answer: "A registered agent receives legal notices and state mail for your LLC at a street address in the state where it is formed. Every state requires one.",
    get: ["Agent in the state you form in", "Notices passed on to you", "First year in every package"],
    steps: ["Order any package", "The agent is named in your articles", "Mail for your LLC goes to the agent", "You receive a notice"],
    good: `The service renews yearly at ${usd(prices.agentYear)}. We remind you first, and you can move to another agent.`,
    faqs: [
      { q: "Can I be my own agent?", a: "Usually, if you have a street address in the state and are there during business hours. Your address becomes part of the public record." },
    ],
  },
  {
    slug: "ein",
    name: "EIN (tax ID)",
    price: `${usd(prices.ein)}, or included from Enhanced`,
    short: "The number the IRS uses for your company. Banks usually ask for it.",
    answer: "An EIN is a nine-digit number the IRS gives a business. You use it for taxes, hiring and most bank applications.",
    get: ["Form SS-4 prepared from your answers", "Application sent to the IRS by fax", "EIN confirmation document"],
    steps: ["Your LLC is approved", "You sign the authorization", "We fax the form to the IRS", "You receive the confirmation"],
    good: "The IRS does not charge for an EIN, and you can apply yourself. Our price is for preparing and sending the form.",
    faqs: [
      { q: "How long does it take?", a: "Allow around 14 business days for a faxed application. The IRS sets the pace and it can take longer." },
      { q: "Do I need a Social Security number?", a: "No. A foreign owner without one can still apply by fax or mail." },
    ],
  },
  {
    slug: "itin",
    name: "ITIN",
    price: usd(prices.itin),
    short: "A personal tax number for people who can't get a Social Security number.",
    answer: "An ITIN is a personal tax number from the IRS for people who must file US taxes but can't get a Social Security number. It is separate from your company's EIN.",
    get: ["Form W-7 prepared", "A list of the documents you need", "Help with IRS follow-up letters"],
    steps: ["Tell us why you need an ITIN", "Send the documents we list", "Review and sign the form", "The IRS decides and replies"],
    good: "Not every LLC owner needs one, and it doesn't give you the right to work in the US. Ask us before you order.",
    faqs: [{ q: "Is an ITIN the same as an EIN?", a: "No. An ITIN belongs to a person. An EIN belongs to a business." }],
  },
  {
    slug: "business-address",
    name: "Business address",
    price: `First year included, then ${usd(prices.sharedAddressYear)} or ${usd(prices.uniqueAddressYear)} a year`,
    short: "A US mailing address for your company, shared or unique.",
    answer: "A business address gives your LLC a US mailing address, so you don't have to use your home. Choose a shared address or one that is only yours.",
    get: ["Shared address in Essential and Enhanced", "Unique address in Elite and Pro", "First year in every package"],
    steps: ["Choose a package", "Confirm your identity if asked", "Receive your address", "Use it on business mail"],
    good: "Banks and payment companies decide which addresses they accept. Some refuse mailing addresses.",
    faqs: [{ q: "Is this the same as my registered agent's address?", a: "No. The agent's address is for legal and state notices. This one is for everyday business mail." }],
  },
  {
    slug: "yearly-renewals",
    name: "Yearly renewals",
    price: `${usd(prices.serviceYear)} service fee plus the state's fee`,
    short: "Deadline reminders and help with the report your state asks for.",
    answer: "Most states want a report, a fee or both to keep an LLC active. We remind you before the deadline and can prepare the filing.",
    get: ["Reminders before each deadline", "The state report prepared", "The full cost shown before you agree"],
    steps: ["We remind you", "You confirm your details", "We show the total", "We file when you say yes"],
    good: "Miss a deadline and a state can add late fees or close the LLC.",
    faqs: [{ q: "Will you charge me without asking?", a: "No renewal is charged unless you agreed to it. We show the price and remind you first." }],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export const homeFaqs = [
  { q: "What will I pay in total?", a: "Your package price plus the state's filing fee. The order page adds them up before you enter any details, and it shows what renews next year." },
  { q: "How long does an LLC take?", a: "Our packages estimate 15 to 25 business days, depending on which you choose. States work at their own speed, so treat it as an estimate." },
  { q: "Do I need to live in the US?", a: "No. People outside the US can own an LLC. Your tax filings will be different, so speak to a US accountant before you start trading." },
  { q: "Will you open a bank account for me?", a: "No. Elite and Pro include video guides, and you apply yourself. The bank decides, and we can't promise approval." },
  { q: "What renews after the first year?", a: `The registered agent is ${usd(prices.agentYear)}, a mailing address is ${usd(prices.sharedAddressYear)} or ${usd(prices.uniqueAddressYear)}, and our service fee is ${usd(prices.serviceYear)}. Your state may charge its own fee. A phone number renews separately.` },
  { q: "Are you a law firm?", a: "No. We prepare and file documents from the information you give us. We can't give legal or tax advice." },
];
