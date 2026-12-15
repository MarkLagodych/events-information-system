import { apiRequest } from "../../../shared/api/httpClient";
import { fetchAllPages } from "../../../shared/api/pagination";
import type { BackendEventRequest, BackendVenueRequest, BackendCategoryRequest } from "../../../entities/suggestion";

export async function loadModerationQueue() {
    const [events, venues, categories] = await Promise.all([
        fetchAllPages<BackendEventRequest>("/api/event-requests?mine=false&status=PENDING"),
        fetchAllPages<BackendVenueRequest>("/api/venue-requests?mine=false&status=PENDING"),
        apiRequest<BackendCategoryRequest[]>("/api/category-requests?mine=false&status=PENDING"),
    ]);
    return { events, venues, categories: categories.data?.details ?? [] };
}

export async function getMySuggestionRequests() {
    const [venues, categories] = await Promise.all([
        fetchAllPages<BackendVenueRequest>("/api/venue-requests?mine=true"),
        apiRequest<BackendCategoryRequest[]>("/api/category-requests?mine=true"),
    ]);
    return { venues, categories: categories.data?.details ?? [] };
}

export async function approveEventRequest(id: string) {
    await apiRequest(`/api/event-requests/${id}/approve`, { method: "POST" });
}

export async function rejectEventRequest(id: string, rejectionReason: string) {
    await apiRequest(`/api/event-requests/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ rejectionReason }),
    });
}

export async function approveVenueRequest(id: number) {
    await apiRequest(`/api/venue-requests/${id}/approve`, { method: "POST" });
}

export async function rejectVenueRequest(id: number, rejectionReason: string) {
    await apiRequest(`/api/venue-requests/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ rejectionReason }),
    });
}

export async function updateVenue(
    id: number,
    venue: { name: string; address: string; description: string; },
) {
    await apiRequest(`/api/venues/${id}`, {
        method: "PATCH",
        body: JSON.stringify(venue),
    });
}

export async function createVenueRequest(venue: {
    name: string;
    address: string;
    description: string;
}) {
    await apiRequest("/api/venue-requests", {
        method: "POST",
        body: JSON.stringify(venue),
    });
}

export async function createCategoryRequest(
    name: string,
    parentId: number | null,
) {
    await apiRequest("/api/category-requests", {
        method: "POST",
        body: JSON.stringify({ name, parentId }),
    });
}

export async function approveCategoryRequest(id: number) {
    await apiRequest(`/api/category-requests/${id}/approve`, {
        method: "POST",
    });
}

export async function rejectCategoryRequest(
    id: number,
    rejectionReason: string,
) {
    await apiRequest(`/api/category-requests/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ rejectionReason }),
    });
}

export async function deleteVenue(id: number) { await apiRequest(`/api/venues/${id}`, { method: "DELETE" }); }
export async function deleteCategory(id: number) { await apiRequest(`/api/categories/${id}`, { method: "DELETE" }); }
export async function updateCategory(id: number, changes: { name: string; parentId?: number; removeParent?: boolean; }) { await apiRequest(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify(changes) }); }
