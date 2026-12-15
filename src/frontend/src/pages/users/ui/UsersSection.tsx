import type { UserRecord } from "../../../entities/user";
import { useAdminUsers, createUser as createUserRequest, updateUserProfile, setUserRole, setUserActive } from "../../../features/manage-users";
import { formatActionError } from "../../../shared/lib/errors";
import { UsersPage } from "./UsersPage";

interface UsersSectionProps {
    userId: string;
    onFlash: (message: string) => void;
}

export function UsersSection({
    userId,
    onFlash,
}: UsersSectionProps) {
    const usersPage = useAdminUsers(userId, onFlash);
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

    return (<>
        {usersPage.loading && <p role="status">Loading users...</p>}
        {usersPage.error && <p role="alert">{usersPage.error}</p>}
        <UsersPage
            users={usersPage.items}
            pagination={usersPage}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    </>);
}
