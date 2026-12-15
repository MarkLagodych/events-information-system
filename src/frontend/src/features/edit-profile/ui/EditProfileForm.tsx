import { useQueryClient } from "@tanstack/react-query";
import { Input } from "../../../shared/ui/atoms/Input";
import { Button } from "../../../shared/ui/atoms/Button";
import { Field } from "../../../shared/ui/molecules/Field";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { updateMyProfile } from "../../../entities/user";
import type { AuthenticatedUser } from "../../../entities/user";
import { getErrorMessage } from "../../../shared/lib/errors";

export function EditProfileForm({ user, onUpdated }: { user: AuthenticatedUser; onUpdated: (user: AuthenticatedUser) => void; }) {
    const queryClient = useQueryClient();
    const [login, setLogin] = useState(user.login);
    const [email, setEmail] = useState(user.email);
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    async function save(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true); setError(""); setSaved(false);
        try {
            const changes = { ...(login.trim() !== user.login ? { login: login.trim() } : {}), ...(email.trim() !== user.email ? { email: email.trim() } : {}), ...(password ? { password } : {}) };
            if (!Object.keys(changes).length) { setSaved(true); return; }
            const updated = await updateMyProfile(changes);
            onUpdated(updated); setPassword(""); setSaved(true);
            await queryClient.invalidateQueries({ queryKey: ["public-user", user.id] });
        } catch (reason) { setError(getErrorMessage(reason)); }
        finally { setBusy(false); }
    }
    return (
        <form className="mt-6 grid gap-4" onSubmit={save}>
            <Field label="Username"><Input value={login} onChange={e => setLogin(e.target.value)} required maxLength={255} autoComplete="username" /></Field>
            <Field label="Email"><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={255} autoComplete="email" /></Field>
            <Field label="New password (optional)"><Input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} maxLength={72} autoComplete="new-password" /></Field>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            {saved && <p role="status" className="text-emerald-700">Profile updated.</p>}
            <Button type="submit" disabled={busy} variant="primary">{busy ? "Saving..." : "Save changes"}</Button>
        </form>
    );
}
