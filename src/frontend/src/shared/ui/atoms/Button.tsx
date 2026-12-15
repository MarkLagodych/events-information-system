import type { ComponentProps } from "react";
import { buttonPrimary, buttonSecondary } from "../styles";

type ButtonProps = ComponentProps<"button"> & {
    variant: "primary" | "secondary";
};

export function Button({ variant, className, ...props }: ButtonProps) {
    return (
        <button
            {...props}
            className={className ?? (variant === "primary" ? buttonPrimary : buttonSecondary)}
        />
    );
}
