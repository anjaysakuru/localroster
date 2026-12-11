export const CATEGORIES = [
  "Restaurant/Cafe",
  "Fitness/Gym",
  "Retail/Apparel",
  "Auto/Services",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PAYMENT_TERMS = [
  "50% upfront / 50% upon posting",
  "100% upon completion of all deliverables",
  "100% upfront",
  "Net 15 after final deliverable",
  "Net 30 after final deliverable",
] as const;

export const INFLUENCER_BENCHMARK = 1.5;
export const REPORTING_THRESHOLD = 600;

export interface Deal {
  businessName: string;
  category: Category;
  businessHandle: string;
  city: string;
  ownerName: string;
  athleteName: string;
  sportKey: string;
  sport: string;
  position: string;
  school: string;
  athleteHandle: string;
  followers: string;
  avgEngagement: string;
  reel: { enabled: boolean; qty: number };
  story: { enabled: boolean; qty: number };
  appearance: { enabled: boolean; qty: number; hours: number };
  promo: { enabled: boolean; code: string; itemName: string };
  whitelisting: { enabled: boolean };
  cash: string;
  product: string;
  commission: string;
  startDate: string;
  dueDate: string;
  paymentTerms: string;
  ncaa: boolean;
  ftc: boolean;
  reporting: boolean;
}

export const emptyDeal = (): Deal => ({
  businessName: "",
  category: "Restaurant/Cafe",
  businessHandle: "",
  city: "",
  ownerName: "",
  athleteName: "",
  sportKey: "",
  sport: "",
  position: "",
  school: "",
  athleteHandle: "",
  followers: "",
  avgEngagement: "",
  reel: { enabled: true, qty: 1 },
  story: { enabled: true, qty: 3 },
  appearance: { enabled: false, qty: 1, hours: 1 },
  promo: { enabled: false, code: "", itemName: "" },
  whitelisting: { enabled: false },
  cash: "",
  product: "",
  commission: "",
  startDate: "",
  dueDate: "",
  paymentTerms: PAYMENT_TERMS[0],
  ncaa: true,
  ftc: true,
  reporting: true,
});

const isoOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const sampleDeal = (): Deal => ({
  businessName: "Taqueria La Lumbre",
  category: "Restaurant/Cafe",
  businessHandle: "lalumbreatx",
  city: "Austin, TX",
  ownerName: "Rosa Delgado",
  athleteName: "Maya Robinson",
  sportKey: "Track & Field",
  sport: "",
  position: "400m",
  school: "University of Texas at Austin",
  athleteHandle: "mayarunsatx",
  followers: "8400",
  avgEngagement: "620",
  reel: { enabled: true, qty: 1 },
  story: { enabled: true, qty: 3 },
  appearance: { enabled: true, qty: 1, hours: 2 },
  promo: { enabled: true, code: "MAYA10", itemName: "The Robinson Bowl" },
  whitelisting: { enabled: false },
  cash: "450",
  product: "200",
  commission: "10",
  startDate: isoOffset(3),
  dueDate: isoOffset(17),
  paymentTerms: PAYMENT_TERMS[0],
  ncaa: true,
  ftc: true,
  reporting: true,
});

export const num = (v: string): number => {
  const n = parseFloat(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const handle = (h: string) => {
  const c = h.trim().replace(/^@+/, "").replace(/\s+/g, "");
  return c ? `@${c}` : "";
};

export const lastName = (full: string) => {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : "";
};

export const firstName = (full: string) => full.trim().split(/\s+/)[0] || "";

export const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const fmtDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return "";
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

export function sportLabel(d: Deal): string {
  const base = d.sportKey && d.sportKey !== "Other" ? d.sportKey : d.sport.trim();
  const pos = d.position.trim();
  if (!base) return "";
  return pos ? `${base} (${pos})` : base;
}

export interface Engagement {
  rate: number;
  multiple: number;
  tier: "elite" | "strong" | "above" | "below";
  label: string;
}

export function engagement(followers: string, avg: string): Engagement | null {
  const f = num(followers);
  const a = num(avg);
  if (f <= 0 || a <= 0) return null;
  const rate = (a / f) * 100;
  if (!Number.isFinite(rate)) return null;
  const multiple = rate / INFLUENCER_BENCHMARK;
  const tier = multiple >= 3 ? "elite" : multiple >= 2 ? "strong" : multiple >= 1 ? "above" : "below";
  const label =
    multiple >= 1
      ? `${multiple.toFixed(1)}x the ~${INFLUENCER_BENCHMARK}% influencer average`
      : `Below the ~${INFLUENCER_BENCHMARK}% influencer average`;
  return { rate, multiple, tier, label };
}

export interface DeliverableItem {
  title: string;
  detail: string;
}

export interface DealModel {
  biz: string;
  athlete: string;
  athleteFirst: string;
  owner: string;
  bizHandle: string;
  athleteHandle: string;
  school: string;
  sport: string;
  city: string;
  category: Category;
  deliverables: DeliverableItem[];
  cash: number;
  product: number;
  commission: number;
  total: number;
  start: string;
  due: string;
  paymentTerms: string;
  itemLabel: string;
  promoCode: string;
  itemName: string;
  hashtags: string[];
  mentions: string[];
  talkingPoints: string[];
  showReporting: boolean;
  ncaa: boolean;
  ftc: boolean;
  whitelisting: boolean;
  engagement: Engagement | null;
  warnings: string[];
}

const plural = (n: number, s: string, p = s + "s") => `${n} ${n === 1 ? s : p}`;

export function buildModel(d: Deal): DealModel {
  const biz = d.businessName.trim() || "[Business Name]";
  const athlete = d.athleteName.trim() || "[Athlete Name]";
  const athleteFirst = firstName(d.athleteName) || "Athlete";
  const bizHandle = handle(d.businessHandle) || "@[business]";
  const athleteHandle = handle(d.athleteHandle);
  const city = d.city.trim();
  const cityIn = city ? `in ${city}` : "in town";
  const aLocal = city ? `${/^[aeiou]/i.test(city) ? "an" : "a"} ${city}` : "a local";
  const promoCode = d.promo.code.trim().toUpperCase();
  const itemName = d.promo.itemName.trim();
  const itemLabel =
    d.category === "Restaurant/Cafe"
      ? "menu item"
      : d.category === "Fitness/Gym"
        ? "class/package"
        : d.category === "Auto/Services"
          ? "service package"
          : "product";

  const deliverables: DeliverableItem[] = [];
  if (d.reel.enabled) {
    deliverables.push({
      title: `${plural(d.reel.qty, "Instagram/TikTok Reel")} - "Local Favorite" shoutout`,
      detail: `15-45 sec vertical video filmed at or featuring ${biz}, tagging ${bizHandle} as a collaborator/mention and disclosed with #ad.`,
    });
  }
  if (d.story.enabled) {
    deliverables.push({
      title: `Instagram Story series (${plural(d.story.qty, "frame")}) with tap-to-redeem promo`,
      detail: `Stories include a ${bizHandle} mention sticker${promoCode ? `, the code ${promoCode}` : ""} and a link or location sticker so followers can redeem in one tap.`,
    });
  }
  if (d.appearance.enabled) {
    deliverables.push({
      title: `${plural(d.appearance.qty, "In-person appearance")} / autograph hour`,
      detail: `${plural(d.appearance.hours, "hour")} each at ${biz}${city ? ` in ${city}` : ""}; date and time mutually agreed in writing at least 7 days in advance.`,
    });
  }
  if (d.promo.enabled) {
    const parts: string[] = [];
    if (promoCode) parts.push(`exclusive promo code "${promoCode}"`);
    if (itemName) parts.push(`custom ${itemLabel} named "${itemName}"`);
    deliverables.push({
      title: parts.length
        ? parts.map((p, i) => (i === 0 ? p[0].toUpperCase() + p.slice(1) : p)).join(" + ")
        : `Exclusive promo code / custom ${itemLabel} naming`,
      detail: `Athlete grants ${biz} permission to use their name for this code/${itemLabel} during the campaign and promotes it in their posts.`,
    });
  }
  if (d.whitelisting.enabled) {
    deliverables.push({
      title: "Whitelisting / paid local ad usage rights (30 days)",
      detail: `${biz} may boost Athlete's sponsored posts as paid ads (e.g., Instagram Partnership Ads / TikTok Spark Ads) for 30 days from posting.`,
    });
  }

  const cash = num(d.cash);
  const product = num(d.product);
  const commission = Math.min(num(d.commission), 100);
  const total = cash + product;

  const hashtags = d.ftc ? ["#ad", "#sponsored"] : [];
  const mentions = [bizHandle];

  const talkingPoints: string[] = [];
  switch (d.category) {
    case "Restaurant/Cafe":
      talkingPoints.push(
        `Share your real go-to order at ${biz} and how it fits your training or game-day routine.`,
        `Say why it's ${aLocal} spot you actually love - hometown pride beats a script.`,
      );
      break;
    case "Fitness/Gym":
      talkingPoints.push(
        `Show a piece of your actual training at ${biz} - fans love seeing the grind.`,
        `Explain what keeps you coming back and why it's the best place to train ${cityIn}.`,
      );
      break;
    case "Retail/Apparel":
      talkingPoints.push(
        `Style or unbox your favorite pick from ${biz} and say how you'd wear it on and off campus.`,
        `Shout out that it's ${aLocal} shop, not a big-box store.`,
      );
      break;
    case "Auto/Services":
      talkingPoints.push(
        `Tell the story of how ${biz} keeps you rolling between practice, class and road trips.`,
        `Highlight the trust factor - why you'd send your teammates and family there.`,
      );
      break;
    default:
      talkingPoints.push(
        `Explain in your own words why you genuinely like ${biz}.`,
        `Lean into the local angle - it's ${aLocal} business supporting hometown athletes.`,
      );
  }
  if (promoCode) talkingPoints.push(`Say the code ${promoCode} out loud AND put it on screen - make it easy to redeem.`);
  if (itemName) talkingPoints.push(`Hype "${itemName}" - it's literally named after you. Invite fans to try it and tag you.`);
  if (d.appearance.enabled) talkingPoints.push(`Invite fans to come meet you at your appearance - post the date and time once confirmed.`);
  talkingPoints.push(`Keep it authentic: talk to your followers like teammates, not an ad. Never imply your school endorses ${biz}.`);

  const warnings: string[] = [];
  if (!d.businessName.trim()) warnings.push("Add a business name");
  if (!d.athleteName.trim()) warnings.push("Add the athlete's name");
  if (!deliverables.length) warnings.push("Select at least one deliverable");
  if (total <= 0 && commission <= 0) warnings.push("Add compensation");
  if (d.startDate && d.dueDate && d.dueDate < d.startDate) warnings.push("Due date is before the start date");

  return {
    biz,
    athlete,
    athleteFirst,
    owner: d.ownerName.trim(),
    bizHandle,
    athleteHandle,
    school: d.school.trim() || "[School/Team]",
    sport: sportLabel(d) || "[Sport]",
    city,
    category: d.category,
    deliverables,
    cash,
    product,
    commission,
    total,
    start: fmtDate(d.startDate) || "[Start Date]",
    due: fmtDate(d.dueDate) || "[Due Date]",
    paymentTerms: d.paymentTerms.trim() || PAYMENT_TERMS[0],
    itemLabel,
    promoCode,
    itemName,
    hashtags,
    mentions,
    talkingPoints,
    showReporting: d.reporting && total >= REPORTING_THRESHOLD,
    ncaa: d.ncaa,
    ftc: d.ftc,
    whitelisting: d.whitelisting.enabled,
    engagement: engagement(d.followers, d.avgEngagement),
    warnings,
  };
}

export function compensationLines(m: DealModel): string[] {
  const lines: string[] = [];
  if (m.cash > 0) lines.push(`Cash payment: ${money(m.cash)}`);
  if (m.product > 0) lines.push(`Free product/food/services valued at ${money(m.product)}`);
  if (m.commission > 0)
    lines.push(`Promo code commission: ${m.commission}% of net sales${m.promoCode ? ` redeemed with code ${m.promoCode}` : " attributed to Athlete's code"}, paid monthly`);
  if (!lines.length) lines.push("Compensation: [to be added]");
  return lines;
}

export interface Section {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export function agreementSections(m: DealModel): Section[] {
  const s: Section[] = [];
  s.push({
    heading: "1. Scope",
    paragraphs: [
      `${m.biz} ("Business") engages ${m.athlete} ("Athlete"), a ${m.sport} athlete at ${m.school}, to promote Business through the name, image and likeness (NIL) deliverables below. Campaign runs from ${m.start}; all deliverables are due by ${m.due}.`,
    ],
  });
  s.push({
    heading: "2. Deliverables",
    bullets: m.deliverables.length ? m.deliverables.map((d) => `${d.title}. ${d.detail}`) : ["[Select deliverables]"],
  });
  s.push({
    heading: "3. Compensation",
    bullets: [
      ...compensationLines(m),
      `Total guaranteed value (cash + product): ${money(m.total)}${m.commission > 0 ? " plus commission" : ""}. Payment terms: ${m.paymentTerms}.`,
    ],
  });
  const content: string[] = [
    `Business may review content before posting for factual accuracy (not to script Athlete's voice). Athlete keeps ownership of their content; Business may reshare organic posts with credit${m.whitelisting ? " and run them as paid ads for 30 days from posting" : ""}. Posts must stay live for at least 30 days.`,
  ];
  if (m.ftc)
    content.push(
      `FTC: Athlete will clearly disclose the paid relationship in every post with #ad or #sponsored (or the platform's Paid Partnership label), placed at the start of captions and visible on video.`,
    );
  s.push({ heading: "4. Content, Usage & FTC Disclosure", paragraphs: content });
  if (m.ncaa || m.showReporting) {
    const comp: string[] = [];
    if (m.ncaa)
      comp.push(
        "Compensation is for NIL promotion only - it is not pay-for-play, not an inducement to enroll or remain at any school, and is not contingent on athletic performance.",
        "Athlete will not use school names, logos, uniforms, or trademarks without written permission from the school.",
      );
    if (m.showReporting)
      comp.push(`This deal is valued at ${money(m.total)} (${money(REPORTING_THRESHOLD)}+). Athlete will report it to their school / NIL clearinghouse (e.g., NIL Go) within 5 business days of signing.`);
    s.push({ heading: "5. NCAA / State NIL Compliance", bullets: comp });
  }
  s.push({
    heading: `${m.ncaa || m.showReporting ? 6 : 5}. Independent Contractor & General Terms`,
    paragraphs: [
      `Athlete is an independent contractor, not an employee, and is responsible for their own taxes (Business may issue a Form 1099). Either party may end this agreement with 7 days' written notice; earned compensation for completed deliverables will be paid. Business may terminate immediately for conduct that harms its reputation. This is the entire agreement and may be changed only in writing.`,
    ],
  });
  return s;
}

export function smsSummary(m: DealModel): string {
  const lines: string[] = [];
  lines.push(`Hey ${m.athleteFirst}! Excited to team up with ${m.biz}. Here's our NIL deal recap:`);
  lines.push("");
  lines.push("DELIVERABLES (due " + m.due + "):");
  if (m.deliverables.length) m.deliverables.forEach((d) => lines.push(`- ${d.title}`));
  else lines.push("- TBD");
  lines.push("");
  lines.push("YOU GET:");
  compensationLines(m).forEach((l) => lines.push(`- ${l}`));
  lines.push(`- Terms: ${m.paymentTerms}`);
  lines.push("");
  lines.push(`TAG: ${m.mentions.join(" ")}${m.hashtags.length ? ` + ${m.hashtags.join(" / ")} on every post` : ""}`);
  if (m.promoCode) lines.push(`CODE: ${m.promoCode}`);
  lines.push(`START: ${m.start}`);
  if (m.showReporting) lines.push(`Reminder: deal is ${money(m.total)} - please report it to your school/NIL clearinghouse within 5 business days.`);
  lines.push("");
  lines.push("I'll send the agreement + your brief as PDFs. Let's go!");
  return lines.join("\n");
}
