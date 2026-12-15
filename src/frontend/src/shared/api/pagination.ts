import type { ApiResponse, PageParams, PageResult } from "./types";
import { apiRequest } from "./httpClient";

interface PageEnvelope<T> {
    content: T[];
    number: number;
    totalPages: number;
    totalElements: number;
}

function withPagination(path: string, params: PageParams): string {
    const query = new URLSearchParams({
        page: String(Math.max(0, params.page - 1)),
        size: String(params.pageSize),
    });
    return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}

export async function requestPage<T>(
    path: string,
    isPublicGet: boolean,
    params: PageParams,
    options?: RequestInit,
): Promise<PageResult<T>> {
    const response = await apiRequest<PageEnvelope<T>>(
        withPagination(path, params),
        isPublicGet,
        options,
    );
    const details = response.data?.details;
    if (
        !details ||
        !Array.isArray(details.content) ||
        typeof details.number !== "number" ||
        typeof details.totalPages !== "number" ||
        typeof details.totalElements !== "number"
    ) {
        throw new Error("Invalid paginated response.");
    }

    return {
        items: details.content,
        page: details.number + 1,
        totalPages: Math.max(1, details.totalPages),
        totalItems: details.totalElements,
    };
}

export async function fetchAllPages<T>(
    path: string,
    isPublicGet: boolean,
    options?: RequestInit,
): Promise<T[]> {
    const fetchPage = (page: number) =>
        requestPage<T>(
            path,
            isPublicGet,
            { page, pageSize: 100 },
            options,
        );
    const first = await fetchPage(1);
    const items = [...first.items];
    for (let page = 2; page <= first.totalPages; page++) {
        const result = await fetchPage(page);
        items.push(...result.items);
    }
    return items;
}

export function responseItems<T>(response: ApiResponse<T[] | { content?: T[] }>): T[] {
    const details = response.data?.details;
    return Array.isArray(details) ? details : details?.content ?? [];
}
