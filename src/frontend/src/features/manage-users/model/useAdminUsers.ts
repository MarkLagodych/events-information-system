import { useServerPage } from "../../../shared/api/useServerPage";
import { getUsers } from "../../../entities/user";
import { useEffect } from "react";

export function useAdminUsers(
    userId: string,
    flash: (message: string) => void,
) {
    const usersPage = useServerPage(getUsers, 10, true, userId);

    useEffect(() => {
        if (usersPage.error) {
            flash(`Could not load users: ${usersPage.error}`);
        }
    }, [usersPage.error, flash]);

    return usersPage;
}
