import type { SubmitEvent } from "react";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { UserRecord } from "../../../entities/user/index.ts";
import type { NewUserDraft, ProfileDraft } from "../../../features/manage-users/index.ts";
import { useState } from "react";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading.tsx";
import { NewUserDialog, UserProfileDialog, UsersTable } from "../../../features/manage-users/index.ts";

type UsersPageProps = {
    users: UserRecord[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onCreateUser: (user: NewUserDraft) => void;
    onUpdateRole: (user: UserRecord, role: "USER" | "MODERATOR") => void;
    onToggleActive: (user: UserRecord) => void;
    onUpdateProfile: (user: UserRecord, email: string, login: string) => void;
};

export function UsersPage({
    users,
    currentPage,
    totalPages,
    totalItems,
    onPageChange,
    onCreateUser,
    onUpdateRole,
    onToggleActive,
    onUpdateProfile,
}: UsersPageProps) {
    const [showNewUserForm, setShowNewUserForm] = useState(false);
    const [newUser, setNewUser] = useState<NewUserDraft>({
        login: "",
        email: "",
        password: "",
        role: "USER",
    });
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [profileDraft, setProfileDraft] = useState<ProfileDraft>({
        login: "",
        email: "",
    });

    function openProfileEditor(user: UserRecord) {
        setEditingUser(user);
        setProfileDraft({ login: user.login, email: user.email });
    }

    function saveProfile(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingUser) return;
        onUpdateProfile(
            editingUser,
            profileDraft.email.trim(),
            profileDraft.login.trim(),
        );
        setEditingUser(null);
    }

    function addUser(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        onCreateUser({
            login: newUser.login.trim(),
            email: newUser.email.trim(),
            password: newUser.password,
            role: newUser.role,
        });
        setNewUser({ login: "", email: "", password: "", role: "USER" });
        setShowNewUserForm(false);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Administrator"
                title="User Management"
                text="Manage user access and account status. The Administrator role cannot be assigned here."
                action={
                    <Button
                        onClick={() => setShowNewUserForm(true)}
                        variant="primary"
                    >
                        + Add User
                    </Button>
                }
            />
            {showNewUserForm && (
                <NewUserDialog
                    newUser={newUser}
                    setNewUser={setNewUser}
                    onSubmit={addUser}
                    onClose={() => setShowNewUserForm(false)}
                />
            )}
            {editingUser && (
                <UserProfileDialog
                    profileDraft={profileDraft}
                    setProfileDraft={setProfileDraft}
                    onSubmit={saveProfile}
                    onClose={() => setEditingUser(null)}
                />
            )}
            <UsersTable
                users={users}
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                onPageChange={onPageChange}
                onEdit={openProfileEditor}
                onUpdateRole={onUpdateRole}
                onToggleActive={onToggleActive}
            />
        </>
    );
}
