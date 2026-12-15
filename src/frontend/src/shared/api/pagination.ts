import type { PageParams, ApiResponse, PageResult } from "./types.ts";

export function withPagination(
    path: string,
    params: PageParams,
): string {
    const searchParams = new URLSearchParams({
        page: String(Math.max(0, params.page - 1)),
        size: String(params.pageSize),
    });
    return `${path}?${searchParams.toString()}`;
}

export function toPageResult<TRaw, TItem>(
    raw: ApiResponse<{
        content?: TRaw[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>,
    mapItem: (item: TRaw) => TItem,
): PageResult<TItem> {
    const details = raw.data?.details;
    return {
        items: (details?.content ?? []).map(mapItem),
        page: (details?.number ?? 0) + 1,
        totalPages: Math.max(1, details?.totalPages ?? 0),
        totalItems: details?.totalElements ?? 0,
    };
}

export function responseItems<T>(
    response: ApiResponse<T[] | { content?: T[]; }>,
): T[] {
    const details = response.data?.details;
    if (!details) return [];
    if (Array.isArray(details)) return details;
    return details.content ?? [];
}
