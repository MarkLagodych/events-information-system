import { useEffect, useState } from "react";
import { getUsers } from "../services/api.ts";
import { UserRecord } from "../types.ts";
import { getErrorMessage } from "./helpers.ts";

export function useAdminUsers(
    isAdmin: boolean,
    page: string,
    flash: (message: string) => void,
) {
    const [users, setUsers] = useState<UserRecord[]>([]);

    useEffect(() => {
        if (isAdmin && page === "users") {
            getUsers()
                .then(setUsers)
                .catch((error: unknown) =>
                    flash(`Could not load users: ${getErrorMessage(error)}`)
                );
        }
    }, [page, isAdmin, flash]);

    return { users, setUsers };
}
