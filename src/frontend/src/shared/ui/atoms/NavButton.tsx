import type { ReactNode } from "react";

export function NavButton(
    { active, onClick, children }: {
        active: boolean;
        onClick: () => void;
        children: ReactNode;
    },
) {
    return (
        <button
            onClick={onClick}
            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
        >
            {children}
        </button>
    );
}
