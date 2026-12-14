import { ReactNode } from "react";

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

export function MobileNav(
    { onClick, children }: { onClick: () => void; children: ReactNode },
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

export function SectionHeading({
    eyebrow,
    title,
    text,
    action,
}: {
    eyebrow: string;
    title: string;
    text: string;
    action: ReactNode;
}) {
    return (
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                {eyebrow && (
                    <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-600">
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                    {title}
                </h1>
                {text && <p className="mt-2 max-w-3xl text-slate-600">{text}</p>}
            </div>
            {action}
        </div>
    );
}
