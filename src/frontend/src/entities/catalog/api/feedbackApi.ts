import { apiRequest } from "../../../shared/api/httpClient.ts";
import type { PageParams, PageResult } from "../../../shared/api/types.ts";
import { withPagination, toPageResult } from "../../../shared/api/pagination.ts";

export async function getEventFeedback(eventId: string) {
    const [comments, reviews] = await Promise.all([
        apiRequest<BackendComment[]>(`/api/events/${eventId}/comments`),
        apiRequest<BackendReview[]>(`/api/events/${eventId}/reviews`),
    ]);
    return {
        comments: comments.data?.details ?? [],
        reviews: reviews.data?.details ?? [],
    };
}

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
