import type { Deal } from "./deal";
import { engagement, num } from "./deal";

export type Tier = "Marquee" | "High-Growth" | "Established" | "Community";

export interface SportProfile {
  name: string;
  multiplier: number;
  tier: Tier;
  blurb: string;
}

const P = (name: string, multiplier: number, tier: Tier, blurb: string): SportProfile => ({ name, multiplier, tier, blurb });

export const SPORTS: SportProfile[] = [
  P("Football", 1.6, "Marquee", "Biggest crowds and local media coverage; fans recognize players around town."),
  P("Men's Basketball", 1.55, "Marquee", "High-visibility winter sport with intense hometown followings."),
  P("Women's Basketball", 1.4, "High-Growth", "One of the fastest-growing NIL markets, with very engaged fan bases."),
  P("Gymnastics", 1.35, "High-Growth", "Large, highly engaged social audiences relative to roster size."),
  P("Volleyball", 1.25, "High-Growth", "Booming attendance and strong social engagement."),
  P("Softball", 1.2, "High-Growth", "Passionate spring following with family-friendly community appeal."),
  P("Baseball", 1.1, "Established", "Steady spring fan base and a long season of home dates."),
  P("Ice Hockey", 1.1, "Established", "Loyal regional fan base in hockey markets."),
  P("Soccer", 1.0, "Established", "Solid community and youth-soccer family reach."),
  P("Lacrosse", 0.95, "Community", "Tight-knit fan base with strong local youth-program ties."),
  P("Wrestling", 0.95, "Community", "Dedicated local following; great fit for gyms and nutrition."),
  P("Track & Field", 0.9, "Community", "Authentic fitness credibility and an affordable, hardworking audience."),
  P("Cross Country", 0.85, "Community", "Niche but loyal; strong fit for running, fitness and health businesses."),
  P("Swimming & Diving", 0.9, "Community", "Health-focused audience; strong fit for fitness and wellness."),
  P("Tennis", 0.85, "Community", "Smaller audience with an affluent, lifestyle-focused following."),
  P("Golf", 0.85, "Community", "Smaller audience with an affluent following; good for premium services."),
  P("Rowing", 0.8, "Community", "Very niche; best value for hyper-local campaigns."),
  P("Other", 0.85, "Community", "Niche sport; price mainly on social reach and local connection."),
];

export const SPORT_NAMES = SPORTS.map((s) => s.name);

export const sportProfile = (key: string): SportProfile | null => SPORTS.find((s) => s.name === key) ?? null;

export const TIER_STYLE: Record<Tier, string> = {
  Marquee: "bg-amber-400 text-navy-950",
  "High-Growth": "bg-emerald-500 text-navy-950",
  Established: "bg-sky-200 text-sky-900",
  Community: "bg-slate-200 text-slate-800",
};

// Heuristic inputs (not market data): starting point for a negotiation.
export const CPM_PER_POST = 12; // $ per 1,000 followers for a feed post / reel
const STORY_FRAME_WEIGHT = 0.25;
const MIN_POST = 40;
const APPEARANCE_BASE_HOURLY = 90;
const PROMO_CODE_FEE = 25;
const NAMING_FEE = 50;
const WHITELIST_SHARE = 0.3;
const ASSUMED_FOLLOWERS = 2500;
const LOW = 0.75;
const HIGH = 1.35;

const round25 = (n: number) => Math.max(25, Math.round(n / 25) * 25);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export interface PriceLine {
  label: string;
  amount: number;
}

export interface PriceEstimate {
  low: number;
  mid: number;
  high: number;
  lines: PriceLine[];
  sport: SportProfile;
  engagementFactor: number;
  followers: number;
  assumedFollowers: boolean;
  offer: number;
  verdict: "none" | "low" | "fair" | "premium";
}

export function estimatePrice(d: Deal): PriceEstimate | null {
  const sport = sportProfile(d.sportKey) ?? sportProfile("Other")!;
  const realFollowers = num(d.followers);
  const followers = realFollowers > 0 ? realFollowers : ASSUMED_FOLLOWERS;
  const er = engagement(d.followers, d.avgEngagement);
  const engagementFactor = er ? clamp(Math.sqrt(er.multiple), 0.7, 1.8) : 1;

  const postValue = Math.max(MIN_POST, (followers / 1000) * CPM_PER_POST * engagementFactor * sport.multiplier);
  const reachFactor = clamp(1 + Math.log10(Math.max(followers, 1000) / 1000) * 0.3, 1, 2.5);

  const lines: PriceLine[] = [];
  let social = 0;
  if (d.reel.enabled) {
    const a = postValue * d.reel.qty;
    social += a;
    lines.push({ label: `${d.reel.qty}x Reel / TikTok`, amount: a });
  }
  if (d.story.enabled) {
    const a = postValue * STORY_FRAME_WEIGHT * d.story.qty;
    social += a;
    lines.push({ label: `${d.story.qty}-frame Story series`, amount: a });
  }
  if (d.appearance.enabled) {
    const a = APPEARANCE_BASE_HOURLY * sport.multiplier * reachFactor * d.appearance.hours * d.appearance.qty;
    lines.push({ label: `${d.appearance.qty}x appearance (${d.appearance.hours} hr)`, amount: a });
  }
  if (d.promo.enabled) {
    const a = (PROMO_CODE_FEE + (d.promo.itemName.trim() ? NAMING_FEE : 0)) * sport.multiplier;
    lines.push({ label: d.promo.itemName.trim() ? "Promo code + item naming" : "Promo code", amount: a });
  }
  if (d.whitelisting.enabled) {
    const a = Math.max(social, postValue) * WHITELIST_SHARE;
    lines.push({ label: "30-day ad usage rights", amount: a });
  }
  if (!lines.length) return null;

  const point = lines.reduce((s, l) => s + l.amount, 0);
  const low = round25(point * LOW);
  const high = Math.max(low + 25, round25(point * HIGH));
  const mid = round25((low + high) / 2);
  const offer = num(d.cash) + num(d.product);
  const verdict = offer <= 0 ? "none" : offer < low ? "low" : offer > high ? "premium" : "fair";
  return { low, mid, high, lines, sport, engagementFactor, followers, assumedFollowers: realFollowers <= 0, offer, verdict };
}
