import { apiRequest } from "../../../shared/api/httpClient";

export async function submitEventComment(eventId: string, body: string) {
    await apiRequest(`/api/events/${eventId}/comments`, false, {
        method: "POST",
        body: JSON.stringify({ body }),
    });
}

export async function submitEventRating(eventId: string, rating: number) {
    await apiRequest(`/api/events/${eventId}/reviews`, false, {
        method: "POST",
        body: JSON.stringify({ rating }),
    });
}

export async function deleteComment(id: number) {
    await apiRequest(`/api/comments/${id}`, false, { method: "DELETE" });
}

export async function updateComment(id: number, body: string) {
    await apiRequest(`/api/comments/${id}`, false, {
        method: "PATCH",
        body: JSON.stringify({ body }),
    });
}

export async function updateEventReview(id: number, rating: number) {
    await apiRequest(`/api/reviews/${id}`, false, {
        method: "PATCH",
        body: JSON.stringify({ rating }),
    });
}
