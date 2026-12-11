"use client";
import { CATEGORIES, PAYMENT_TERMS, REPORTING_THRESHOLD, lastName, money, type Deal, type DealModel } from "@/lib/deal";
import { CheckCard, Field, PrefixInput, Select, Stepper, TextInput, Toggle } from "./ui";
import { EngagementBadge } from "./EngagementBadge";
import { PriceRange, SportTierCard } from "./PriceRange";
import { SPORT_NAMES, type PriceEstimate } from "@/lib/pricing";

export const STEPS = ["Business & Athlete", "Campaign", "Pay & Dates", "Compliance"] as const;

type Props = {
  deal: Deal;
  model: DealModel;
  price: PriceEstimate | null;
  step: number;
  set: <K extends keyof Deal>(k: K, v: Deal[K]) => void;
};

const digits = (v: string) => v.replace(/[^0-9]/g, "");
const decimal = (v: string) => v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");

export function Wizard({ deal, model, price, step, set }: Props) {
  if (step === 0)
    return (
      <div className="space-y-6">
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-navy-900">The Business</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name" className="sm:col-span-2">
              <TextInput value={deal.businessName} onChange={(e) => set("businessName", e.target.value)} placeholder="e.g. Taqueria La Lumbre" />
            </Field>
            <Field label="Category">
              <Select value={deal.category} options={CATEGORIES} onChange={(e) => set("category", e.target.value as Deal["category"])} />
            </Field>
            <Field label="City">
              <TextInput value={deal.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Austin, TX" />
            </Field>
            <Field label="Instagram / TikTok handle">
              <PrefixInput prefix="@" value={deal.businessHandle.replace(/^@+/, "")} onChange={(e) => set("businessHandle", e.target.value)} placeholder="yourbusiness" />
            </Field>
            <Field label="Owner / signer name">
              <TextInput value={deal.ownerName} onChange={(e) => set("ownerName", e.target.value)} placeholder="e.g. Rosa Delgado" />
            </Field>
          </div>
        </section>
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-navy-900">The Athlete</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Athlete name">
              <TextInput value={deal.athleteName} onChange={(e) => set("athleteName", e.target.value)} placeholder="e.g. Maya Robinson" />
            </Field>
            <Field label="Athlete handle">
              <PrefixInput prefix="@" value={deal.athleteHandle.replace(/^@+/, "")} onChange={(e) => set("athleteHandle", e.target.value)} placeholder="athletehandle" />
            </Field>
            <Field label="Sport">
              <Select value={deal.sportKey} options={["", ...SPORT_NAMES]} labels={{ "": "Select sport…" }} onChange={(e) => set("sportKey", e.target.value)} />
            </Field>
            {deal.sportKey === "Other" && (
              <Field label="Sport name">
                <TextInput value={deal.sport} onChange={(e) => set("sport", e.target.value)} placeholder="e.g. Beach Volleyball" />
              </Field>
            )}
            <Field label="Position / event (optional)">
              <TextInput value={deal.position} onChange={(e) => set("position", e.target.value)} placeholder="e.g. Point Guard, 400m" />
            </Field>
            <Field label="School / Team">
              <TextInput value={deal.school} onChange={(e) => set("school", e.target.value)} placeholder="e.g. UT Austin" />
            </Field>
            <Field label="Follower count (optional)">
              <TextInput inputMode="numeric" value={deal.followers} onChange={(e) => set("followers", digits(e.target.value))} placeholder="e.g. 8400" />
            </Field>
            <Field label="Avg. likes / views (optional)">
              <TextInput inputMode="numeric" value={deal.avgEngagement} onChange={(e) => set("avgEngagement", digits(e.target.value))} placeholder="e.g. 620" />
            </Field>
          </div>
          <EngagementBadge e={model.engagement} />
          {deal.sportKey && <SportTierCard est={price} />}
        </section>
      </div>
    );

  if (step === 1) {
    const ln = lastName(deal.athleteName) || "[Last Name]";
    const suggestion =
      deal.category === "Restaurant/Cafe" ? `The ${ln} Bowl` : deal.category === "Fitness/Gym" ? `The ${ln} Burn` : deal.category === "Auto/Services" ? `The ${ln} Tune-Up` : `The ${ln} Edition`;
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600">Mix high-engagement social posts with a real-world local hook that drives foot traffic.</p>
        <CheckCard checked={deal.reel.enabled} onChange={(v) => set("reel", { ...deal.reel, enabled: v })} title='Instagram/TikTok Reel — "Local Favorite" shoutout' subtitle="Short-form video at your location. Highest reach per dollar.">
          <Field label="Quantity">
            <Stepper label="reels" value={deal.reel.qty} onChange={(v) => set("reel", { ...deal.reel, qty: v })} max={10} />
          </Field>
        </CheckCard>
        <CheckCard checked={deal.story.enabled} onChange={(v) => set("story", { ...deal.story, enabled: v })} title="Instagram Story series + tap-to-redeem promo code" subtitle="Link/location sticker + code. Directly trackable redemptions.">
          <Field label="Story frames">
            <Stepper label="story frames" value={deal.story.qty} onChange={(v) => set("story", { ...deal.story, qty: v })} max={15} />
          </Field>
        </CheckCard>
        <CheckCard checked={deal.appearance.enabled} onChange={(v) => set("appearance", { ...deal.appearance, enabled: v })} title="In-person appearance / autograph hour" subtitle="Hometown fans show up. Pure foot traffic.">
          <Field label="Appearances">
            <Stepper label="appearances" value={deal.appearance.qty} onChange={(v) => set("appearance", { ...deal.appearance, qty: v })} max={10} />
          </Field>
          <Field label="Duration each">
            <Stepper label="hours" value={deal.appearance.hours} onChange={(v) => set("appearance", { ...deal.appearance, hours: v })} min={0.5} max={8} step={0.5} unit="hr" />
          </Field>
        </CheckCard>
        <CheckCard checked={deal.promo.enabled} onChange={(v) => set("promo", { ...deal.promo, enabled: v })} title="Exclusive promo code / custom item naming" subtitle={`e.g. "The ${ln} Bowl" — gives fans a reason to visit and ask for it by name.`}>
          <Field label="Promo code" className="w-full sm:w-40">
            <TextInput value={deal.promo.code} onChange={(e) => set("promo", { ...deal.promo, code: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder={`${(lastName(deal.athleteName) || "NAME").toUpperCase()}10`} />
          </Field>
          <Field label="Custom item name" className="min-w-0 flex-1">
            <TextInput value={deal.promo.itemName} onChange={(e) => set("promo", { ...deal.promo, itemName: e.target.value })} placeholder={suggestion} />
          </Field>
          {!deal.promo.itemName && (
            <button type="button" onClick={() => set("promo", { ...deal.promo, itemName: suggestion })} className="rounded-lg border border-emerald-500 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50">
              Use &ldquo;{suggestion}&rdquo;
            </button>
          )}
        </CheckCard>
        <CheckCard checked={deal.whitelisting.enabled} onChange={(v) => set("whitelisting", { enabled: v })} title="Whitelisting / paid local ad usage rights (30 days)" subtitle="Boost the athlete's post as a geo-targeted ad from their account." />
        {price && <PriceRange est={price} compact />}
      </div>
    );
  }

  if (step === 2)
    return (
      <div className="space-y-6">
        <PriceRange
          est={price}
          onUseMid={
            price
              ? () => {
                  const product = Math.min(Number(deal.product) || 0, price.mid);
                  set("cash", String(price.mid - product));
                }
              : undefined
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Cash payout">
            <PrefixInput prefix="$" inputMode="decimal" value={deal.cash} onChange={(e) => set("cash", decimal(e.target.value))} placeholder="450" />
          </Field>
          <Field label="Free product / food value">
            <PrefixInput prefix="$" inputMode="decimal" value={deal.product} onChange={(e) => set("product", decimal(e.target.value))} placeholder="200" />
          </Field>
          <Field label="Promo commission (opt.)">
            <PrefixInput suffix="%" inputMode="decimal" value={deal.commission} onChange={(e) => set("commission", decimal(e.target.value))} placeholder="10" />
          </Field>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-navy-900 px-4 py-3 text-white">
          <span className="text-xs font-semibold uppercase tracking-wide text-navy-200">Total deal value</span>
          <span className="text-xl font-extrabold tabular-nums">
            {money(model.total)}
            {model.commission > 0 && <span className="ml-1 text-sm font-semibold text-emerald-400">+ {model.commission}%</span>}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Campaign start date">
            <TextInput type="date" value={deal.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </Field>
          <Field label="Deliverable due date">
            <TextInput type="date" value={deal.dueDate} min={deal.startDate || undefined} onChange={(e) => set("dueDate", e.target.value)} />
          </Field>
        </div>
        <Field label="Payment terms">
          <Select value={(PAYMENT_TERMS as readonly string[]).includes(deal.paymentTerms) ? deal.paymentTerms : PAYMENT_TERMS[0]} options={PAYMENT_TERMS} onChange={(e) => set("paymentTerms", e.target.value)} />
        </Field>
      </div>
    );

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">Smart guardrails are on by default to keep the athlete eligible and the business protected.</p>
      <Toggle checked={deal.ncaa} onChange={(v) => set("ncaa", v)} label="NCAA / State NIL disclosures" description="No pay-for-play or recruiting inducements. No school logos, uniforms or trademarks without written permission." />
      <Toggle checked={deal.ftc} onChange={(v) => set("ftc", v)} label="FTC #ad / #sponsored requirement" description="Every post must clearly disclose the paid relationship at the start of the caption and on-screen." />
      <Toggle
        checked={deal.reporting}
        onChange={(v) => set("reporting", v)}
        label={`$${REPORTING_THRESHOLD}+ school reporting reminder`}
        description={
          <>
            Reminds the athlete to report deals of ${REPORTING_THRESHOLD}+ to their school / NIL clearinghouse within 5 business days.{" "}
            <span className={`font-semibold ${model.total >= REPORTING_THRESHOLD ? "text-amber-700" : "text-slate-500"}`}>
              {model.total >= REPORTING_THRESHOLD ? `This deal (${money(model.total)}) triggers it.` : `This deal (${money(model.total)}) is under the threshold.`}
            </span>
          </>
        }
      />
    </div>
  );
}
