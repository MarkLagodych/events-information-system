import type { ReactNode } from "react";

type MainTemplateProps = {
    header: ReactNode;
    overlay: ReactNode;
    children: ReactNode;
    footer: ReactNode;
};

export function MainTemplate({ header, overlay, children, footer }: MainTemplateProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {header}
            {overlay}
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>
            {footer}
        </div>
    );
}
