import { getUserLogin } from "../api/userApi.ts";

export async function resolveUserLogins(
    userIds: Iterable<string>,
): Promise<Map<string, string>> {
    const userIdsSet = new Set(userIds);
    const logins = await Promise.all(
        [...userIdsSet].map((userId) =>
            getUserLogin(userId).catch(() => null).then((login) =>
                [
                    userId,
                    login,
                ] as const
            )
        ),
    );

    return new Map(
        logins.filter(
            (entry): entry is readonly [string, string] => entry[1] !== null,
        ),
    );
}
