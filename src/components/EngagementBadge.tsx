import { INFLUENCER_BENCHMARK, type Engagement } from "@/lib/deal";

const tierStyle: Record<Engagement["tier"], string> = {
  elite: "bg-emerald-500 text-navy-950",
  strong: "bg-emerald-400 text-navy-950",
  above: "bg-emerald-100 text-emerald-800",
  below: "bg-amber-100 text-amber-800",
};

const tierName: Record<Engagement["tier"], string> = {
  elite: "Elite engagement",
  strong: "Strong engagement",
  above: "Above average",
  below: "Below benchmark",
};

export function EngagementBadge({ e, compact = false }: { e: Engagement | null; compact?: boolean }) {
  if (!e) {
    if (compact) return null;
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        Add follower count and average likes/views to calculate engagement rate vs. the ~{INFLUENCER_BENCHMARK}% influencer benchmark.
      </div>
    );
  }
  if (compact)
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${tierStyle[e.tier]}`}>
        {e.rate.toFixed(1)}% ER · {e.multiple.toFixed(1)}x avg
      </span>
    );
  const pct = Math.min(100, (e.multiple / 5) * 100);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Engagement rate</div>
          <div className="text-3xl font-extrabold tabular-nums text-navy-900">{e.rate.toFixed(2)}%</div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${tierStyle[e.tier]}`}>{tierName[e.tier]}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${e.multiple >= 1 ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${Math.max(pct, 3)}%` }} />
      </div>
      <div className="mt-2 text-xs font-medium text-slate-600">{e.label}</div>
    </div>
  );
}
