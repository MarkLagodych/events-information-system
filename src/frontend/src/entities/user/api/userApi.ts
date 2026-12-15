import type { PageParams, PageResult } from "../../../shared/api/types.ts";
import type { UserRecord } from "../model/types.ts";
import { apiRequest } from "../../../shared/api/httpClient.ts";
import { withPagination, toPageResult } from "../../../shared/api/pagination.ts";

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
