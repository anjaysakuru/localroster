"use client";
import type { ReactNode } from "react";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function Select({ options, labels, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[]; labels?: Record<string, string> }) {
  return (
    <select {...props} className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%230b1b33%22 stroke-width=%223%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-9`}>
      {options.map((o) => (
        <option key={o} value={o}>
          {labels?.[o] ?? o}
        </option>
      ))}
    </select>
  );
}

export function PrefixInput({ prefix, suffix, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { prefix?: string; suffix?: string }) {
  return (
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">{prefix}</span>}
      <input {...props} className={`${inputCls} ${prefix ? "pl-7" : ""} ${suffix ? "pr-8" : ""}`} />
      {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">{suffix}</span>}
    </div>
  );
}

export function Stepper({ value, onChange, min = 1, max = 20, step = 1, unit, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string; label: string }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white shadow-sm" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(clamp(value - step))} disabled={value <= min} className="h-9 w-9 rounded-l-lg text-lg font-bold text-navy-700 hover:bg-slate-100 disabled:opacity-30">
        -
      </button>
      <span className="min-w-14 px-1 text-center text-sm font-semibold tabular-nums text-navy-900">
        {value}
        {unit ? ` ${unit}` : ""}
      </span>
      <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(clamp(value + step))} disabled={value >= max} className="h-9 w-9 rounded-r-lg text-lg font-bold text-navy-700 hover:bg-slate-100 disabled:opacity-30">
        +
      </button>
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${checked ? "border-emerald-500 bg-emerald-50/60" : "border-slate-200 bg-white hover:border-slate-300"}`}
    >
      <span className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-emerald-500" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span>
        <span className="block text-sm font-semibold text-navy-900">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{description}</span>}
      </span>
    </button>
  );
}

export function CheckCard({ checked, onChange, title, subtitle, children }: { checked: boolean; onChange: (v: boolean) => void; title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className={`rounded-xl border transition ${checked ? "border-emerald-500 bg-white shadow-sm ring-1 ring-emerald-500/20" : "border-slate-200 bg-white/70"}`}>
      <label className="flex cursor-pointer items-start gap-3 p-4">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-emerald-600" />
        <span>
          <span className="block text-sm font-semibold text-navy-900">{title}</span>
          <span className="mt-0.5 block text-xs text-slate-600">{subtitle}</span>
        </span>
      </label>
      {checked && children && <div className="flex flex-wrap items-end gap-4 border-t border-slate-100 px-4 pb-4 pt-3 pl-12">{children}</div>}
    </div>
  );
}
