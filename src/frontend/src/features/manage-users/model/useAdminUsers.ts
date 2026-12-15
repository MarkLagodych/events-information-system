import { useServerPage } from "../../../shared/api/useServerPage";
import { getUsers } from "../../../entities/user";
import { useEffect } from "react";

export function useAdminUsers(
    isAdmin: boolean,
    page: string,
    flash: (message: string) => void,
) {
    const usersPage = useServerPage(getUsers, 10, isAdmin && page === "users");

    useEffect(() => {
        if (usersPage.error) {
            flash(`Could not load users: ${usersPage.error}`);
        }
    }, [usersPage.error, flash]);

    return usersPage;
}
