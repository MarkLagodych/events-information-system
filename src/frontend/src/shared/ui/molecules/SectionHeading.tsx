import type { ReactNode } from "react";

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
