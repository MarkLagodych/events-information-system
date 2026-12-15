import type { UserRecord } from "../../../entities/user/index.ts";
import { createUser as createUserRequest, updateUserProfile, setUserRole, setUserActive } from "../../../features/manage-users/index.ts";
import { formatActionError } from "../../../shared/lib/errors.ts";
import { UsersPage } from "./UsersPage.tsx";

export interface UsersSectionProps {
    users: UserRecord[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onReloadUsers: () => void;
    onFlash: (message: string) => void;
}

export function UsersSection({
    users,
    currentPage,
    totalPages,
    totalItems,
    onPageChange,
    onReloadUsers,
    onFlash,
}: UsersSectionProps) {
    async function createAdminUser(details: {
        login: string;
        email: string;
        password: string;
        role: "USER" | "MODERATOR";
    }) {
        try {
            await createUserRequest(details);
            onReloadUsers();
            onFlash("User account created.");
        } catch (error) {
            onFlash(formatActionError("Could not create user", error));
        }
    }

    async function changeUserProfile(
        target: UserRecord,
        email: string,
        login: string,
    ) {
        try {
            await updateUserProfile(target.id, { email, login });
            onReloadUsers();
            onFlash("User profile updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user profile", error));
        }
    }

    async function changeUserRole(
        target: UserRecord,
        nextRole: "USER" | "MODERATOR",
    ) {
        try {
            await setUserRole(target.id, nextRole);
            onReloadUsers();
            onFlash("User role updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user role", error));
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            onReloadUsers();
            onFlash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user status", error));
        }
    }

    return (
        <UsersPage
            users={users}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={onPageChange}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    );
}
