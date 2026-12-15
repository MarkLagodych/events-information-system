import type { Credentials } from "../../../features/auth";
import { AuthForm } from "../../../features/auth";

interface AuthSectionProps {
    mode: "login" | "register";
    busy: boolean;
    error: string;
    onClearError: () => void;
    onNavigate: (nextPage: string) => void;
    onAuthenticate: (
        mode: "login" | "register",
        credentials: Credentials,
    ) => Promise<void>;
}

export function AuthSection({
    mode,
    busy,
    error,
    onClearError,
    onNavigate,
    onAuthenticate,
}: AuthSectionProps) {
    return (
        <AuthForm
            mode={mode}
            busy={busy}
            error={error}
            onModeChange={(nextMode) => {
                onClearError();
                onNavigate(nextMode);
            }}
            onSubmit={(credentials) => onAuthenticate(mode, credentials)}
        />
    );
}
