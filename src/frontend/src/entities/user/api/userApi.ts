import type { PageParams, PageResult } from "../../../shared/api/types";
import type { UserRecord } from "../model/types";
import { apiRequest } from "../../../shared/api/httpClient";
import { withPagination, toPageResult } from "../../../shared/api/pagination";

export async function getUsers(
    params: PageParams,
): Promise<PageResult<UserRecord>> {
    const response = await apiRequest<{
        content?: UserRecord[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(withPagination("/api/users", params));
    return toPageResult(response, (user) => user);
}

export async function getUserLogin(userId: string): Promise<string | null> {
    const response = await apiRequest<UserRecord>(
        `/api/users/${userId}/public`,
    );
    return response.data?.details?.login ?? null;
}

export type PublicUser = Pick<UserRecord, "id" | "login" | "email">;

export async function getPublicUser(userId: string): Promise<PublicUser> {
    const response = await apiRequest<PublicUser>(`/api/users/${encodeURIComponent(userId)}/public`);
    if (!response.data?.details) throw new Error("User profile not found.");
    return response.data.details;
}

export async function updateMyProfile(changes: Partial<Pick<UserRecord, "login" | "email">> & { password?: string; }): Promise<UserRecord> {
    const response = await apiRequest<UserRecord>("/api/users/me", { method: "PATCH", body: JSON.stringify(changes) });
    if (!response.data?.details) throw new Error("The backend did not return the updated profile.");
    return response.data.details;
}
