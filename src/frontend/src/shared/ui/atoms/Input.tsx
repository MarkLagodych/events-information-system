import type { ComponentProps } from "react";
import { inputClass } from "../styles.ts";

export function Input({ className = inputClass, ...props }: ComponentProps<"input">) {
    return <input {...props} className={className} />;
}
