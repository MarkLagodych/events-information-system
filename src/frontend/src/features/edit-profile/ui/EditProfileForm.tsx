import { useQueryClient } from "@tanstack/react-query";
import { Input } from "../../../shared/ui/atoms/Input";
import { Button } from "../../../shared/ui/atoms/Button";
import { Field } from "../../../shared/ui/molecules/Field";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { updateMyProfile } from "../../../entities/user";
import type { AuthenticatedUser } from "../../../entities/user";
import { getErrorMessage } from "../../../shared/lib/errors";

export function EditProfileForm({
    user,
    onUpdated,
}: {
    user: AuthenticatedUser;
    onUpdated: (user: AuthenticatedUser) => void;
}) {
    const queryClient = useQueryClient();
    const [login, setLogin] = useState(user.login);
    const [email, setEmail] = useState(user.email);
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);

    async function save(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        try {
            const changes: Parameters<typeof updateMyProfile>[0] = {};
            const trimmedLogin = login.trim();
            const trimmedEmail = email.trim();
            if (trimmedLogin !== user.login) changes.login = trimmedLogin;
            if (trimmedEmail !== user.email) changes.email = trimmedEmail;
            if (password) changes.password = password;

            if (!Object.keys(changes).length) {
                window.alert("No changes to save.");
                return;
            }
            const updated = await updateMyProfile(changes);
            onUpdated(updated);
            setPassword("");
            await queryClient.invalidateQueries({ queryKey: ["public-user", user.id] });
            window.alert("Profile updated.");
        } catch (reason) {
            window.alert(`Could not update profile: ${getErrorMessage(reason)}`);
        } finally {
            setBusy(false);
        }
    }

    return (
        <form className="mt-6 grid gap-4" onSubmit={save}>
            <Field label="Username">
                <Input
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    required
                    maxLength={255}
                    autoComplete="username"
                />
            </Field>
            <Field label="Email">
                <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    maxLength={255}
                    autoComplete="email"
                />
            </Field>
            <Field label="New password (optional)">
                <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                />
            </Field>
            <Button
                type="submit"
                disabled={busy}
                variant="primary"
            >
                {busy ? "Saving..." : "Save changes"}
            </Button>
        </form>
    );
}
