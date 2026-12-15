import type { ComponentProps } from "react";
import { inputClass } from "../styles.ts";

export function Select({ className = inputClass, ...props }: ComponentProps<"select">) {
    return <select {...props} className={className} />;
}
