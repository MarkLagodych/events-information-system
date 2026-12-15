import { apiRequest } from "../../../shared/api/httpClient.ts";

export async function submitEventComment(eventId: string, body: string) {
    await apiRequest(`/api/events/${eventId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body }),
    });
}

export async function submitEventRating(eventId: string, rating: number) {
    await apiRequest(`/api/events/${eventId}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating }),
    });
}

export async function deleteComment(id: number) {
    await apiRequest(`/api/comments/${id}`, { method: "DELETE" });
}

export async function updateComment(id: number, body: string) {
    await apiRequest(`/api/comments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ body }),
    });
}

export async function updateEventReview(id: number, rating: number) {
    await apiRequest(`/api/reviews/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ rating }),
    });
}
