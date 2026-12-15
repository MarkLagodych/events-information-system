import type { ServerPage } from "../../../shared/api/types";
import type { UserRecord } from "../../../entities/user";
import { createUser as createUserRequest, updateUserProfile, setUserRole, setUserActive } from "../../../features/manage-users";
import { formatActionError } from "../../../shared/lib/errors";
import { UsersPage } from "./UsersPage";

interface UsersSectionProps {
    usersPage: ServerPage<UserRecord>;
    onFlash: (message: string) => void;
}

export function UsersSection({
    usersPage,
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
            usersPage.reload();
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
            usersPage.reload();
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
            usersPage.reload();
            onFlash("User role updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user role", error));
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            usersPage.reload();
            onFlash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user status", error));
        }
    }

    return (
        <UsersPage
            users={usersPage.items}
            pagination={usersPage}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    );
}
