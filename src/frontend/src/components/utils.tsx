import { ReactNode } from "react";

export const buttonPrimary =
    "rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50";
export const buttonSecondary =
    "rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50";
export const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";
export const cardClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";

export function Field(
    { label, children, className }: { label: string; children: ReactNode; className?: string },
) {
    return (
        <label className={`block ${className ?? ""}`}>
            <span className="mb-2 block text-sm font-bold text-slate-700">
                {label}
            </span>
            {children}
        </label>
    );
}
