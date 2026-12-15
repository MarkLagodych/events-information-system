import { apiRequest } from "../../../shared/api/httpClient";
import type { PageParams, PageResult } from "../../../shared/api/types";
import { requestPage } from "../../../shared/api/pagination";

export async function getEventCommentsPage(
    eventId: string,
    params: PageParams,
): Promise<PageResult<BackendComment>> {
    return await requestPage<BackendComment>(`/api/events/${eventId}/comments`, true, params);
}

export async function getEventReviewsPage(
    eventId: string,
    params: PageParams,
): Promise<PageResult<BackendReview>> {
    return await requestPage<BackendReview>(`/api/events/${eventId}/reviews`, true, params);
}

export async function getEventAverageRating(eventId: string): Promise<number | null> {
    const response = await apiRequest<{ averageRating: number | null }>(
        `/api/events/${encodeURIComponent(eventId)}/reviews/average`,
        true,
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
