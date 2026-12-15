import type { PageParams, ApiResponse, PageResult } from "./types";
import { apiRequest } from "./httpClient";

type PageEnvelope<T> = { content: T[]; number: number; totalPages: number; totalElements: number; };

export function withPagination(path: string, params: PageParams): string {
    const query = new URLSearchParams({ page: String(Math.max(0, params.page - 1)), size: String(params.pageSize) });
    return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}

export function toPageResult<TRaw, TItem>(raw: ApiResponse<Partial<PageEnvelope<TRaw>>>, mapItem: (item: TRaw) => TItem): PageResult<TItem> {
    const details = raw.data?.details;
    if (!details || !Array.isArray(details.content) || typeof details.number !== "number" || typeof details.totalPages !== "number" || typeof details.totalElements !== "number") {
        throw new Error("Invalid paginated response.");
    }
    return { items: details.content.map(mapItem), page: details.number + 1, totalPages: Math.max(1, details.totalPages), totalItems: details.totalElements };
}

export async function fetchAllPages<T>(path: string, options?: RequestInit): Promise<T[]> {
    const fetchPage = async (page: number) => toPageResult(await apiRequest<PageEnvelope<T>>(withPagination(path, { page, pageSize: 100 }), options), item => item);
    const first = await fetchPage(1);
    const items = [...first.items];
    for (let page = 2; page <= first.totalPages; page++) {
        const result = await fetchPage(page);
        items.push(...result.items);
    }
    return items;
}

export function responseItems<T>(response: ApiResponse<T[] | { content?: T[]; }>): T[] {
    const details = response.data?.details;
    return Array.isArray(details) ? details : details?.content ?? [];
}
