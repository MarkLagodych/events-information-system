import { apiRequest } from "../../../shared/api/httpClient";
import type { PageParams, PageResult } from "../../../shared/api/types";
import { withPagination, toPageResult } from "../../../shared/api/pagination";

export async function getEventCommentsPage(
    eventId: string,
    params: PageParams,
): Promise<PageResult<BackendComment>> {
    const response = await apiRequest<{
        content?: BackendComment[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(
        withPagination(`/api/events/${eventId}/comments`, params),
    );
    return toPageResult(response, (comment) => comment);
}

export async function getEventReviewsPage(
    eventId: string,
    params: PageParams,
): Promise<PageResult<BackendReview>> {
    const response = await apiRequest<{
        content?: BackendReview[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(
        withPagination(`/api/events/${eventId}/reviews`, params),
    );
    return toPageResult(response, (review) => review);
}

export async function getEventAverageRating(eventId: string): Promise<number | null> {
    const response = await apiRequest<{ averageRating: number | null }>(
        `/api/events/${encodeURIComponent(eventId)}/reviews/average`,
    );
    const rating = response.data?.details?.averageRating;
    if (rating !== null && typeof rating !== "number") {
        throw new Error("Invalid average rating response.");
    }
    return rating;
}

export type BackendComment = {
    id: number;
    body: string;
    createdAt: string;
    eventId: number;
    authorId: string;
};

export type BackendReview = {
    id: number;
    rating: number;
    eventId: number;
    authorId: string;
};
