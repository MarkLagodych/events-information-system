import { DialogForm } from "../../../shared/ui/organisms/DialogForm.tsx";
import { Input } from "../../../shared/ui/atoms/Input.tsx";
import { Select } from "../../../shared/ui/atoms/Select.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { Dispatch, SetStateAction, SubmitEvent } from "react";
import { cardClass } from "../../../shared/ui/styles.ts";
import { Field } from "../../../shared/ui/molecules/Field.tsx";

export type NewUserDraft = {
    login: string;
    email: string;
    password: string;
    role: "USER" | "MODERATOR";
};

export type ProfileDraft = { login: string; email: string; };

export function NewUserDialog(
    { newUser, setNewUser, onSubmit, onClose }: {
        newUser: NewUserDraft;
        setNewUser: Dispatch<SetStateAction<NewUserDraft>>;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <DialogForm
            aria-labelledby="new-user-title"
            onSubmit={onSubmit}
            className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
        >
            <h2 id="new-user-title" className="text-xl font-black">Add User</h2>
            <Field label="Login">
                <Input
                    required
                    value={newUser.login}
                    onChange={(event) =>
                        setNewUser((prev) => ({
                            ...prev,
                            login: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Email">
                <Input
                    required
                    type="email"
                    value={newUser.email}
                    onChange={(event) =>
                        setNewUser((prev) => ({
                            ...prev,
                            email: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Temporary Password">
                <Input
                    required
                    type="password"
                    minLength={8}
                    value={newUser.password}
                    onChange={(event) =>
                        setNewUser((prev) => ({
                            ...prev,
                            password: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Role">
                <Select
                    value={newUser.role}
                    onChange={(event) =>
                        setNewUser((prev) => ({
                            ...prev,
                            role: event.target.value as "USER" | "MODERATOR",
                        }))}
                >
                    <option value="USER">Registered User</option>
                    <option value="MODERATOR">Moderator</option>
                </Select>
            </Field>
            <div className="flex justify-end gap-3">
                <Button type="button" onClick={onClose} variant="secondary">
                    Cancel
                </Button>
                <Button variant="primary">Create User</Button>
            </div>
        </DialogForm>
    );
}

export function UserProfileDialog(
    { profileDraft, setProfileDraft, onSubmit, onClose }: {
        profileDraft: ProfileDraft;
        setProfileDraft: Dispatch<SetStateAction<ProfileDraft>>;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <DialogForm
            aria-labelledby="edit-profile-title"
            onSubmit={onSubmit}
            className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
        >
            <h2 id="edit-profile-title" className="text-xl font-black">
                Edit User Profile
            </h2>
            <Field label="Login">
                <Input
                    required
                    value={profileDraft.login}
                    onChange={(event) =>
                        setProfileDraft((prev) => ({
                            ...prev,
                            login: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Email">
                <Input
                    required
                    type="email"
                    value={profileDraft.email}
                    onChange={(event) =>
                        setProfileDraft((prev) => ({
                            ...prev,
                            email: event.target.value,
                        }))}
                />
            </Field>
            <div className="flex justify-end gap-3">
                <Button type="button" onClick={onClose} variant="secondary">
                    Cancel
                </Button>
                <Button variant="primary">Save Changes</Button>
            </div>
        </DialogForm>
    );
}
