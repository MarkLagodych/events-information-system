import type { ComponentProps } from "react";
import { inputClass } from "../styles";

export function Select({ className = inputClass, ...props }: ComponentProps<"select">) {
    return <select {...props} className={className} />;
}
