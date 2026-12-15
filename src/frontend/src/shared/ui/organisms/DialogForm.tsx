import type { ComponentProps } from "react";

export function DialogForm(props: ComponentProps<"form">) {
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form {...props} role="dialog" aria-modal="true" />
        </div>
    );
}
