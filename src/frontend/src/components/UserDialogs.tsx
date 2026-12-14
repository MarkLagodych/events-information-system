import { Dispatch, SetStateAction } from "react";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./utils.tsx";

export type NewUserDraft = {
    login: string;
    email: string;
    password: string;
    role: "USER" | "MODERATOR";
};

export type ProfileDraft = { login: string; email: string };

export function NewUserDialog(
    { newUser, setNewUser, onSubmit, onClose }: {
        newUser: NewUserDraft;
        setNewUser: Dispatch<SetStateAction<NewUserDraft>>;
        onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="new-user-title"
                onSubmit={onSubmit}
                className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
            >
                <h2 id="new-user-title" className="text-xl font-black">Add User</h2>
                <Field label="Login">
                    <input
                        required
                        value={newUser.login}
                        onChange={(event) =>
                            setNewUser((prev) => ({
                                ...prev,
                                login: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <Field label="Email">
                    <input
                        required
                        type="email"
                        value={newUser.email}
                        onChange={(event) =>
                            setNewUser((prev) => ({
                                ...prev,
                                email: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <Field label="Temporary Password">
                    <input
                        required
                        type="password"
                        minLength={8}
                        value={newUser.password}
                        onChange={(event) =>
                            setNewUser((prev) => ({
                                ...prev,
                                password: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <Field label="Role">
                    <select
                        value={newUser.role}
                        onChange={(event) =>
                            setNewUser((prev) => ({
                                ...prev,
                                role: event.target.value as "USER" | "MODERATOR",
                            }))}
                        className={inputClass}
                    >
                        <option value="USER">Registered User</option>
                        <option value="MODERATOR">Moderator</option>
                    </select>
                </Field>
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={onClose} className={buttonSecondary}>
                        Cancel
                    </button>
                    <button className={buttonPrimary}>Create User</button>
                </div>
            </form>
        </div>
    );
}

export function UserProfileDialog(
    { profileDraft, setProfileDraft, onSubmit, onClose }: {
        profileDraft: ProfileDraft;
        setProfileDraft: Dispatch<SetStateAction<ProfileDraft>>;
        onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-profile-title"
                onSubmit={onSubmit}
                className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
            >
                <h2 id="edit-profile-title" className="text-xl font-black">
                    Edit User Profile
                </h2>
                <Field label="Login">
                    <input
                        required
                        value={profileDraft.login}
                        onChange={(event) =>
                            setProfileDraft((prev) => ({
                                ...prev,
                                login: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <Field label="Email">
                    <input
                        required
                        type="email"
                        value={profileDraft.email}
                        onChange={(event) =>
                            setProfileDraft((prev) => ({
                                ...prev,
                                email: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={onClose} className={buttonSecondary}>
                        Cancel
                    </button>
                    <button className={buttonPrimary}>Save Changes</button>
                </div>
            </form>
        </div>
    );
}
