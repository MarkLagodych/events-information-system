import type { ReactNode } from "react";

export function MobileNav(
    { onClick, children }: { onClick: () => void; children: ReactNode; },
) {
    return (
        <button
            onClick={onClick}
            className="rounded-xl bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700"
        >
            {children}
        </button>
    );
}
