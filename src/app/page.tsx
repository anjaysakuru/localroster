"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { buildModel, emptyDeal, sampleDeal, smsSummary, type Deal } from "@/lib/deal";
import { STEPS, Wizard } from "@/components/Wizard";
import { estimatePrice } from "@/lib/pricing";
import { Preview, type PreviewTab } from "@/components/Preview";

const STORAGE_KEY = "localroster:deal:v1";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

export default function Home() {
  const [deal, setDeal] = useState<Deal>(emptyDeal);
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<PreviewTab>("agreement");
  const [mobileView, setMobileView] = useState<"build" | "preview">("build");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setDeal({ ...emptyDeal(), ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(deal));
  }, [deal, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const model = useMemo(() => buildModel(deal), [deal]);
  const price = useMemo(() => estimatePrice(deal), [deal]);
  const set = useCallback(<K extends keyof Deal>(k: K, v: Deal[K]) => setDeal((d) => ({ ...d, [k]: v })), []);

  const loadSample = () => {
    setDeal(sampleDeal());
    setToast("Sample deal loaded: Austin taco shop x college track athlete");
  };
  const reset = () => {
    setDeal(emptyDeal());
    setStep(0);
    setToast("Started a fresh deal");
  };

  const download = async (kind: "agreement" | "brief") => {
    setBusy(kind);
    try {
      const pdf = await import("@/lib/pdf");
      if (kind === "agreement") await pdf.downloadAgreement(model);
      else await pdf.downloadBrief(model);
      setToast(kind === "agreement" ? "Sponsor Agreement PDF downloaded" : "Locker-Room Brief PDF downloaded");
    } catch (e) {
      console.error(e);
      setToast("Could not generate the PDF. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const copySms = async () => {
    const ok = await copyText(smsSummary(model));
    setToast(ok ? "SMS summary copied — paste it into a text or DM" : "Copy failed — open the SMS tab and copy manually");
    if (!ok) setTab("sms");
  };

  const actions = (
    <>
      <button type="button" onClick={() => download("agreement")} disabled={!!busy} className="flex-1 rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-60">
        {busy === "agreement" ? "Generating…" : (<><span className="lg:hidden">Agreement PDF</span><span className="hidden lg:inline">Sponsor Agreement PDF</span></>)}
      </button>
      <button type="button" onClick={() => download("brief")} disabled={!!busy} className="flex-1 rounded-lg bg-amber-400 px-3 py-2.5 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60">
        {busy === "brief" ? "Generating…" : (<><span className="lg:hidden">Brief PDF</span><span className="hidden lg:inline">Athlete Brief PDF</span></>)}
      </button>
      <button type="button" onClick={copySms} className="flex-1 rounded-lg border border-white/25 bg-white/10 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-white/20">
        <span className="lg:hidden">Copy SMS</span>
        <span className="hidden lg:inline">Copy SMS Summary</span>
      </button>
    </>
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-sm font-black text-navy-950">LR</div>
            <div className="min-w-0">
              <div className="text-lg font-extrabold leading-tight tracking-tight">
                Local<span className="text-emerald-400">Roster</span>
              </div>
              <div className="hidden truncate text-xs text-navy-200 sm:block">NIL deal &amp; deliverable briefs for local businesses hiring hometown athletes</div>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={reset} className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-navy-200 hover:bg-white/10 hover:text-white sm:block">
              Reset
            </button>
            <button type="button" onClick={loadSample} className="rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-navy-950 shadow hover:bg-amber-300">
              Load Sample Deal
            </button>
          </div>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-xs text-slate-600 sm:px-6">
          <span className="font-semibold text-navy-900">Handshake deal → structured campaign + 2 PDFs in under 60 seconds.</span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <b className="text-emerald-600">3–5x</b> engagement vs. typical influencers
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <b className="text-emerald-600">Hometown</b> loyalty &amp; real foot traffic
          </span>
          <span className="hidden items-center gap-1.5 md:flex">
            <b className="text-emerald-600">100%</b> in your browser — nothing stored on a server
          </span>
        </div>
      </section>

      <div className="sticky top-[61px] z-20 border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur lg:hidden">
        <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-semibold" role="tablist">
          {(["build", "preview"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={mobileView === v} onClick={() => setMobileView(v)} className={`rounded-md py-2 capitalize transition ${mobileView === v ? "bg-navy-900 text-white shadow" : "text-slate-600"}`}>
              {v === "build" ? "Build Deal" : "Live Preview"}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className={`${mobileView === "build" ? "block" : "hidden"} lg:block`}>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <nav className="grid grid-cols-4 border-b border-slate-200" aria-label="Wizard steps">
              {STEPS.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={step === i ? "step" : undefined}
                  className={`relative flex flex-col items-center gap-1 px-1 py-3 text-center text-[11px] font-semibold transition sm:text-xs ${step === i ? "text-navy-900" : "text-slate-500 hover:text-navy-700"}`}
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step === i ? "bg-navy-900 text-white" : i < step ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"}`}>{i < step ? "✓" : i + 1}</span>
                  <span className="leading-tight">{s}</span>
                  {step === i && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-emerald-500" />}
                </button>
              ))}
            </nav>
            <div className="p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-extrabold text-navy-900">
                <span className="text-emerald-600">Step {step + 1}.</span> {STEPS[step]}
              </h2>
              <Wizard deal={deal} model={model} price={price} step={step} set={set} />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:px-6">
              <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-slate-100 disabled:invisible">
                ← Back
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" onClick={() => setStep((s) => s + 1)} className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-navy-800">
                  Next: {STEPS[step + 1]} →
                </button>
              ) : (
                <button type="button" onClick={() => setMobileView("preview")} className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-navy-950 shadow hover:bg-emerald-400 lg:hidden">
                  Review &amp; Export →
                </button>
              )}
            </div>
          </div>
          {model.warnings.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span className="font-bold">To finish: </span>
              {model.warnings.join(" · ")}
            </div>
          )}
        </div>

        <div className={`${mobileView === "preview" ? "block" : "hidden"} lg:block`}>
          <div className="lg:sticky lg:top-[80px]">
            <div className="overflow-hidden rounded-2xl border border-navy-800 bg-navy-900 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-navy-200">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  Live preview
                </div>
                <div className="flex rounded-lg bg-navy-950/60 p-1 text-xs font-semibold" role="tablist">
                  {(
                    [
                      ["agreement", "Agreement"],
                      ["brief", "Athlete Brief"],
                      ["sms", "SMS"],
                    ] as const
                  ).map(([k, l]) => (
                    <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-md px-3 py-1.5 transition ${tab === k ? "bg-white text-navy-900" : "text-navy-200 hover:text-white"}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="hidden gap-2 px-4 py-3 lg:flex">{actions}</div>
              <div className="bg-slate-200/80 p-3 sm:p-5 lg:max-h-[calc(100vh-215px)] lg:overflow-y-auto">
                <Preview model={model} tab={tab} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-800 bg-navy-900/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl gap-2 [&>button]:px-2 [&>button]:py-2.5 [&>button]:text-[13px]">{actions}</div>
      </div>

      {toast && (
        <div role="status" className="fixed left-1/2 top-20 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-full text-center bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white shadow-2xl ring-1 ring-emerald-500/50">
          {toast}
        </div>
      )}
    </div>
  );
}
