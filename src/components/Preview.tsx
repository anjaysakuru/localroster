"use client";
import { agreementSections, compensationLines, money, REPORTING_THRESHOLD, smsSummary, type DealModel } from "@/lib/deal";
import { EngagementBadge } from "./EngagementBadge";

export type PreviewTab = "agreement" | "brief" | "sms";

export function Preview({ model, tab }: { model: DealModel; tab: PreviewTab }) {
  if (tab === "agreement") return <AgreementPreview m={model} />;
  if (tab === "brief") return <BriefPreview m={model} />;
  return <SmsPreview m={model} />;
}

function AgreementPreview({ m }: { m: DealModel }) {
  return (
    <article className="mx-auto w-full max-w-[640px] overflow-hidden rounded-md bg-white text-[13px] leading-relaxed text-slate-800 shadow-xl ring-1 ring-slate-200">
      <header className="border-b-4 border-emerald-500 bg-navy-900 px-6 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400">LocalRoster | NIL Sponsor Agreement</div>
            <h2 className="mt-1 break-words text-xl font-extrabold">
              {m.biz} <span className="text-navy-300">x</span> {m.athlete}
            </h2>
          </div>
          <div className="text-right text-[11px] text-navy-200">
            <div>Effective: {m.start}</div>
            <div>Due: {m.due}</div>
            <div className="font-semibold text-white">
              Value: {money(m.total)}
              {m.commission > 0 ? ` + ${m.commission}%` : ""}
            </div>
          </div>
        </div>
      </header>
      <div className="space-y-4 px-6 py-5 sm:px-8">
        <p className="italic text-slate-500">
          This NIL Sponsorship Agreement is made between {m.biz}
          {m.owner ? ` (represented by ${m.owner})` : ""}
          {m.city ? `, ${m.city}` : ""} and {m.athlete}
          {m.athleteHandle ? ` (${m.athleteHandle})` : ""}. Plain-English terms:
        </p>
        {agreementSections(m).map((s) => (
          <section key={s.heading}>
            <h3 className="mb-1 border-l-[3px] border-emerald-500 pl-2 text-[12px] font-extrabold uppercase tracking-wide text-navy-900">{s.heading}</h3>
            {s.paragraphs?.map((p, i) => (
              <p key={i} className="mb-1">
                {p}
              </p>
            ))}
            {s.bullets && (
              <ul className="space-y-1">
                {s.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section className="border-t border-slate-200 pt-4">
          <h3 className="text-[12px] font-extrabold uppercase tracking-wide text-navy-900">Signatures</h3>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            {[
              { role: `Business Owner — ${m.biz}`, name: m.owner },
              { role: "Athlete", name: m.athlete.startsWith("[") ? "" : m.athlete },
            ].map((x) => (
              <div key={x.role}>
                <div className="h-8 border-b border-slate-800" />
                <div className="mt-1 text-[11px] text-slate-500">{x.role} signature</div>
                <div className="mt-4 flex gap-4">
                  <div className="flex-1">
                    <div className="h-6 border-b border-slate-800 text-[12px] text-slate-800">{x.name}</div>
                    <div className="mt-1 text-[11px] text-slate-500">Printed name</div>
                  </div>
                  <div className="w-24">
                    <div className="h-6 border-b border-slate-800" />
                    <div className="mt-1 text-[11px] text-slate-500">Date</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <p className="pt-2 text-center text-[10px] text-slate-400">
          Template generated with LocalRoster. Not legal advice — review with your school&apos;s compliance office or an attorney before signing.
        </p>
      </div>
    </article>
  );
}

function BriefPreview({ m }: { m: DealModel }) {
  const tags = [...m.mentions, ...m.hashtags];
  return (
    <article className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[22px] bg-white text-[13px] text-slate-800 shadow-xl ring-1 ring-slate-200">
      <header className="border-b-4 border-emerald-500 bg-navy-900 px-5 pb-5 pt-5 text-white">
        <div className="flex justify-between text-[10px] font-bold uppercase tracking-[0.18em]">
          <span className="text-amber-400">Locker-Room Brief</span>
          <span className="font-medium normal-case tracking-normal text-navy-300">by LocalRoster</span>
        </div>
        <h2 className="mt-2 break-words text-2xl font-extrabold leading-tight">{m.athlete}</h2>
        <div className="font-bold text-emerald-400">x {m.biz}</div>
        <div className="mt-1 text-[11px] text-navy-200">
          {m.sport} | {m.school}
        </div>
        {m.engagement && (
          <div className="mt-3">
            <EngagementBadge e={m.engagement} compact />
          </div>
        )}
      </header>
      <div className="space-y-5 p-5">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { l: "Campaign starts", v: m.start, c: "bg-emerald-500" },
            { l: "Everything due by", v: m.due, c: "bg-amber-500" },
          ].map((d) => (
            <div key={d.l} className="relative rounded-lg bg-slate-50 py-2.5 pl-4 pr-2">
              <span className={`absolute bottom-2 left-0 top-2 w-[3px] ${d.c}`} />
              <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{d.l}</div>
              <div className="text-[13px] font-bold text-navy-900">{d.v}</div>
            </div>
          ))}
        </div>
        <section>
          <h3 className="mb-2 text-[11px] font-extrabold uppercase tracking-wide text-navy-900">Your deliverables</h3>
          <div className="space-y-2">
            {(m.deliverables.length ? m.deliverables : [{ title: "Deliverables to be confirmed", detail: "Select deliverables in step 2." }]).map((d, i) => (
              <div key={i} className="flex gap-3 rounded-lg border border-slate-200 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">{i + 1}</span>
                <div>
                  <div className="font-bold leading-snug text-slate-900">{d.title}</div>
                  <div className="mt-0.5 text-[11.5px] leading-snug text-slate-500">{d.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-lg border-[1.5px] border-amber-500 bg-amber-50 p-3.5">
          <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-700">Must tag on every post</div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-lg font-extrabold text-navy-900">
            {tags.map((t) => (
              <span key={t} className="break-all">
                {t}
              </span>
            ))}
          </div>
          {m.promoCode && (
            <div className="mt-1 text-[12px] font-bold text-emerald-700">
              PROMO CODE: {m.promoCode}
              {m.itemName ? ` | ${m.itemName}` : ""}
            </div>
          )}
        </section>
        <section>
          <h3 className="mb-2 text-[11px] font-extrabold uppercase tracking-wide text-navy-900">Talking points (use your own words)</h3>
          <ul className="space-y-1.5">
            {m.talkingPoints.map((t, i) => (
              <li key={i} className="flex gap-2 leading-snug">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">You get</h3>
          <ul className="space-y-1">
            {[...compensationLines(m), `Payment terms: ${m.paymentTerms}`].map((c, i) => (
              <li key={i} className="flex gap-2 leading-snug">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-emerald-700" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </section>
        {(m.ftc || m.ncaa || m.showReporting) && (
          <section>
            <h3 className="mb-2 text-[11px] font-extrabold uppercase tracking-wide text-rose-700">Stay eligible</h3>
            <ul className="space-y-1 text-[12px]">
              {m.ftc && <Warn>Put #ad or #sponsored at the START of every caption and on-screen in videos. Turn on the Paid Partnership label.</Warn>}
              {m.ncaa && <Warn>No school logos, uniforms or trademarks unless your school approves in writing.</Warn>}
              {m.showReporting && (
                <Warn>
                  Deal is {money(m.total)} ({money(REPORTING_THRESHOLD)}+): report it to your school / NIL clearinghouse within 5 business days.
                </Warn>
              )}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}

function Warn({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2 leading-snug">
      <span className="font-extrabold text-rose-700">!</span>
      <span>{children}</span>
    </li>
  );
}

function SmsPreview({ m }: { m: DealModel }) {
  return (
    <div className="mx-auto w-full max-w-[400px] rounded-[28px] bg-white p-4 shadow-xl ring-1 ring-slate-200">
      <div className="mb-3 border-b border-slate-100 pb-3 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">{m.athleteFirst.slice(0, 1).toUpperCase() || "A"}</div>
        <div className="mt-1 text-xs font-semibold text-slate-700">{m.athlete}</div>
      </div>
      <div className="ml-auto max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-emerald-600 px-3.5 py-2.5 text-[13px] leading-snug text-white">{smsSummary(m)}</div>
    </div>
  );
}
