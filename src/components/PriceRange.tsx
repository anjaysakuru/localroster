"use client";
import { money } from "@/lib/deal";
import { CPM_PER_POST, TIER_STYLE, type PriceEstimate } from "@/lib/pricing";

const verdictUi = {
  none: { cls: "border-slate-200 bg-slate-50 text-slate-700", title: "Enter an offer to compare", body: "Add cash and/or product value below to see how your offer stacks up." },
  low: { cls: "border-amber-300 bg-amber-50 text-amber-900", title: "Below the suggested range", body: "The athlete may pass. Consider adding cash, free product, or trimming deliverables." },
  fair: { cls: "border-emerald-300 bg-emerald-50 text-emerald-900", title: "Fair offer", body: "Your offer is within the suggested range for this sport and audience." },
  premium: { cls: "border-sky-300 bg-sky-50 text-sky-900", title: "Premium offer", body: "Above the range. That's fine for a priority partnership; you could ask for an extra deliverable." },
} as const;

export function SportTierCard({ est }: { est: PriceEstimate | null }) {
  if (!est) return null;
  const s = est.sport;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${TIER_STYLE[s.tier]}`}>{s.tier}</span>
      <div className="text-xs leading-relaxed text-slate-600">
        <span className="font-semibold text-navy-900">
          {s.name} popularity: {s.multiplier.toFixed(2)}x pricing weight.
        </span>{" "}
        {s.blurb}
      </div>
    </div>
  );
}

export function PriceRange({ est, onUseMid, compact = false }: { est: PriceEstimate | null; onUseMid?: () => void; compact?: boolean }) {
  if (!est)
    return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">Select at least one deliverable to get a suggested price range.</div>;

  const span = est.high - est.low;
  const scaleMin = Math.max(0, est.low - span * 0.6);
  const scaleMax = est.high + span * 0.6;
  const pos = (v: number) => `${Math.min(100, Math.max(0, ((v - scaleMin) / (scaleMax - scaleMin)) * 100))}%`;
  const v = verdictUi[est.verdict];

  if (compact)
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy-900 px-4 py-3 text-white">
        <span className="text-xs font-semibold uppercase tracking-wide text-navy-200">Suggested fair range</span>
        <span className="text-lg font-extrabold tabular-nums">
          {money(est.low)} – {money(est.high)}
        </span>
      </div>
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-navy-800 bg-navy-900 text-white shadow-lg">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Suggested fair deal range</div>
            <div className="mt-1 text-3xl font-extrabold tabular-nums">
              {money(est.low)} <span className="text-navy-300">–</span> {money(est.high)}
            </div>
            <div className="mt-1 text-xs text-navy-200">
              Midpoint {money(est.mid)} · total cash + product value · commission is extra
            </div>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TIER_STYLE[est.sport.tier]}`}>
            {est.sport.name} · {est.sport.tier}
          </span>
        </div>

        <div className="relative mt-6 h-2.5 rounded-full bg-navy-700">
          <div className="absolute inset-y-0 rounded-full bg-emerald-500" style={{ left: pos(est.low), right: `calc(100% - ${pos(est.high)})` }} />
          {est.offer > 0 && (
            <div className="absolute -top-1.5 h-5.5 w-1 -translate-x-1/2 rounded bg-amber-400 ring-2 ring-navy-900" style={{ left: pos(est.offer) }} title={`Your offer: ${money(est.offer)}`} />
          )}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-navy-300">
          <span>Low</span>
          {est.offer > 0 && <span className="font-semibold text-amber-300">Your offer: {money(est.offer)}</span>}
          <span>High</span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-lg bg-navy-800 p-2">
            <div className="text-navy-300">Sport weight</div>
            <div className="text-sm font-bold">{est.sport.multiplier.toFixed(2)}x</div>
          </div>
          <div className="rounded-lg bg-navy-800 p-2">
            <div className="text-navy-300">Followers</div>
            <div className="text-sm font-bold">{est.assumedFollowers ? "~2.5K*" : est.followers.toLocaleString("en-US")}</div>
          </div>
          <div className="rounded-lg bg-navy-800 p-2">
            <div className="text-navy-300">Engagement boost</div>
            <div className="text-sm font-bold">{est.engagementFactor.toFixed(2)}x</div>
          </div>
        </div>

        <details className="group mt-3">
          <summary className="cursor-pointer list-none text-xs font-semibold text-emerald-400 hover:text-emerald-300">
            <span className="group-open:hidden">Show breakdown ▸</span>
            <span className="hidden group-open:inline">Hide breakdown ▾</span>
          </summary>
          <ul className="mt-2 space-y-1 text-xs text-navy-100">
            {est.lines.map((l) => (
              <li key={l.label} className="flex justify-between border-b border-navy-800 pb-1">
                <span>{l.label}</span>
                <span className="tabular-nums">~{money(Math.round(l.amount))}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-relaxed text-navy-300">
            Estimate, not market data. Based on a ~${CPM_PER_POST} per 1,000 followers per post rule of thumb, adjusted by engagement vs. the 1.5% benchmark and by sport popularity. Appearances scale with local reach. Use it as a negotiation starting point.
            {est.assumedFollowers && " *No follower count entered; assumes ~2,500 followers."}
          </p>
        </details>
      </div>
      <div className={`flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5 ${v.cls}`}>
        <div className="text-xs">
          <span className="font-bold">{v.title}.</span> {v.body}
        </div>
        {onUseMid && est.verdict !== "fair" && (
          <button type="button" onClick={onUseMid} className="shrink-0 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-800">
            Use midpoint ({money(est.mid)})
          </button>
        )}
      </div>
    </div>
  );
}
