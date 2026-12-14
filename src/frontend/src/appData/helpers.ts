import { getUserLogin } from "../services/api.ts";
import { PublicDataResponse } from "./types.ts";

export function formatStatus(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
}

export function getErrorMessage(
    error: unknown,
    fallback = "Request failed.",
): string {
    return error instanceof Error ? error.message : fallback;
}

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

export function indexCatalogLookups(
    publicData: Pick<PublicDataResponse, "categories" | "venues">,
) {
    return {
        categoriesById: new Map(
            publicData.categories.map((item) => [item.id, item] as const),
        ),
        venuesById: new Map(
            publicData.venues.map((item) => [item.id, item] as const),
        ),
    };
}

export function appendUniqueId(ids: string[], id: string): string[] {
    return ids.includes(id) ? ids : [...ids, id];
}

export function removeId(ids: string[], id: string): string[] {
    return ids.filter((item) => item !== id);
}
