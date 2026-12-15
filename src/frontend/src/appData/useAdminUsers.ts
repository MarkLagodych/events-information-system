import { useEffect } from "react";
import { getUsers } from "../services/api.ts";
import { useServerPage } from "./useServerPage.ts";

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
