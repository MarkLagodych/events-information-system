import {
    ApiResponse,
    AuthenticatedUser,
    BackendCategory,
    BackendCategoryRequest,
    BackendEvent,
    BackendEventRegistration,
    BackendEventRegistrationCount,
    BackendEventRequest,
    BackendRegistration,
    BackendVenue,
    BackendVenueRequest,
    Credentials,
    EventCreateData,
    EventRecord,
    PageParams,
    PageResult,
    UserRecord,
    VenueRecord,
} from "../types.ts";
import { formatStatus } from "../appData/helpers.ts";
import { toEventRecord } from "./eventMapper.ts";

const authTokenKey = "eventis-auth-token";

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

function responseItems<T>(
    response: ApiResponse<T[] | { content?: T[] }>,
): T[] {
    const details = response.data?.details;
    if (!details) return [];
    if (Array.isArray(details)) return details;
    return details.content ?? [];
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    const token = window.localStorage.getItem(authTokenKey);
    const method = (options.method ?? "GET").toUpperCase();
    const requestPath = path.split("?", 1)[0];
    const isPublicGet = method === "GET" && (
        requestPath === "/api/categories" ||
        requestPath === "/api/venues" ||
        requestPath === "/api/events" ||
        /^\/api\/events\/[^/]+$/.test(requestPath)
    );
    if (token && !headers.has("Authorization") && !isPublicGet) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(path, { ...options, headers });
    const payload = response.status === 204
        ? null
        : await response.json().catch(() => null) as ApiResponse<T> | null;
    if (!response.ok) {
        if (response.status === 401) {
            clearSavedToken();
        }
        const error = payload?.error;
        const details = Array.isArray(error?.details)
            ? error.details.filter((detail): detail is string => typeof detail === "string")
            : [];
        const message = details.length > 0 ? details.join(" ") : error?.message?.trim();
        throw new Error(message || "Request failed.");
    }
    if (!payload) {
        if (response.status === 204) return {} as ApiResponse<T>;
        throw new Error("The backend returned an invalid response.");
    }
    return payload;
}

export async function loadPublicData() {
    const [categoriesResponse, venuesResponse, eventsResponse] = await Promise
        .all([
            apiRequest<BackendCategory[] | { content?: BackendCategory[] }>(
                "/api/categories",
            ),
            apiRequest<BackendVenue[] | { content?: BackendVenue[] }>(
                "/api/venues",
            ),
            apiRequest<BackendEvent[] | { content?: BackendEvent[] }>(
                "/api/events",
            ),
        ]);

    return {
        categories: responseItems(categoriesResponse),
        venues: responseItems(venuesResponse),
        events: responseItems(eventsResponse),
    };
}

export async function authenticate(
    mode: "login" | "register",
    credentials: Credentials,
): Promise<{ token: string; user: AuthenticatedUser }> {
    const body = mode === "login"
        ? (credentials.email.includes("@")
            ? { email: credentials.email, password: credentials.password }
            : { login: credentials.email, password: credentials.password })
        : credentials;

    const response = await apiRequest<string>(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(body),
    });
    const token = response.data?.details;
    if (typeof token !== "string" || !token) {
        throw new Error("The backend did not return an authentication token.");
    }

    const profileResponse = await apiRequest<AuthenticatedUser>(
        "/api/users/me",
        {
            headers: { Authorization: `Bearer ${token}` },
        },
    );
    const user = profileResponse.data?.details;
    if (!user) throw new Error("The backend did not return a user profile.");

    window.localStorage.setItem(authTokenKey, token);
    return { token, user };
}

export function getSavedToken() {
    return window.localStorage.getItem(authTokenKey);
}

export function clearSavedToken() {
    window.localStorage.removeItem(authTokenKey);
}

export async function logout() {
    await apiRequest("/api/auth/logout", { method: "POST" });
    clearSavedToken();
}

export async function getCurrentUser(token: string) {
    const response = await apiRequest<AuthenticatedUser>("/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data?.details;
}

export async function getMyRegistrations(token: string) {
    const response = await apiRequest<BackendRegistration[]>(
        "/api/event-registrations?mine=true",
        { headers: { Authorization: `Bearer ${token}` } },
    );
    return (response.data?.details ?? []).map((registration) => ({
        eventId: String(registration.eventId),
        registrationId: registration.id,
        eventFeeId: registration.eventFeeId,
        paymentConfirmedAt: registration.paymentConfirmedAt,
    }));
}

export async function getEventRegistrations(eventId: string) {
    const response = await apiRequest<BackendEventRegistration[]>(
        `/api/events/${eventId}/registrations`,
    );
    return response.data?.details ?? [];
}

export async function getAllEventRegistrations() {
    const response = await apiRequest<BackendEventRegistration[]>(
        "/api/event-registrations?mine=false",
    );
    return response.data?.details ?? [];
}

export async function getEventRegistrationsPage(
    params: PageParams,
): Promise<PageResult<BackendEventRegistration>> {
    const response = await apiRequest<{
        content?: BackendEventRegistration[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(
        `${withPagination("/api/event-registrations", params)}&mine=false`,
    );
    return toPageResult(response, (registration) => registration);
}

export async function getVenuesPage(
    params: PageParams,
): Promise<PageResult<VenueRecord>> {
    const response = await apiRequest<{
        content?: VenueRecord[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(withPagination("/api/venues", params));
    return toPageResult(response, (venue) => ({
        ...venue,
        status: formatStatus(venue.status),
    }));
}

export async function confirmEventRegistrationPayment(registrationId: number) {
    await apiRequest(`/api/event-registrations/${registrationId}`, {
        method: "PATCH",
    });
}

export async function getEventRegistrationCount(eventId: string) {
    const response = await apiRequest<BackendEventRegistrationCount>(
        `/api/events/${eventId}/registrations/count`,
    );
    return response.data?.details?.count ?? 0;
}

export async function getEventsPage(
    params: PageParams,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): Promise<PageResult<EventRecord>> {
    const response = await apiRequest<{
        content?: BackendEvent[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(withPagination("/api/events", params));
    return toPageResult(response, (event) => toEventRecord(event, categoriesById, venuesById));
}

export async function registerForEvent(
    eventId: string,
    eventFeeId: number | null,
) {
    const response = await apiRequest<{ id: number }>(
        `/api/events/${eventId}/registrations`,
        {
            method: "POST",
            body: JSON.stringify({ eventFeeId }),
        },
    );
    return response.data?.details?.id ?? null;
}

export async function cancelEventRegistration(registrationId: number) {
    await apiRequest(`/api/event-registrations/${registrationId}`, {
        method: "DELETE",
    });
}

export async function createEvent(
    data: EventCreateData,
    categoryId: number,
    venueId: number,
) {
    const fees = data.ticketTypes.map((ticket) => {
        const normalizedPrice = ticket.price.replace(/,/g, ".").trim();
        const price = Number(normalizedPrice);
        return { name: ticket.name, price };
    });
    if (fees.some((fee) => !Number.isFinite(fee.price) || fee.price < 0)) {
        throw new Error("Ticket prices must be a non-negative number.");
    }

    await apiRequest("/api/event-requests", {
        method: "POST",
        body: JSON.stringify({
            title: data.title,
            description: data.description,
            startsAt: data.start,
            endsAt: data.end,
            capacity: data.capacity,
            advancePaymentRequired: data.advancePaymentRequired,
            fees,
            categoryId,
            venueId,
        }),
    });
}

export async function loadModerationQueue() {
    const [events, venues, categories] = await Promise.all([
        apiRequest<BackendEventRequest[]>(
            "/api/event-requests?mine=false&status=PENDING",
        ),
        apiRequest<BackendVenueRequest[]>(
            "/api/venue-requests?mine=false&status=PENDING",
        ),
        apiRequest<BackendCategoryRequest[]>(
            "/api/category-requests?mine=false&status=PENDING",
        ),
    ]);

    return {
        events: events.data?.details ?? [],
        venues: venues.data?.details ?? [],
        categories: categories.data?.details ?? [],
    };
}

export async function getMySuggestionRequests() {
    const [venues, categories] = await Promise.all([
        apiRequest<BackendVenueRequest[]>("/api/venue-requests?mine=true"),
        apiRequest<BackendCategoryRequest[]>(
            "/api/category-requests?mine=true",
        ),
    ]);

    return {
        venues: venues.data?.details ?? [],
        categories: categories.data?.details ?? [],
    };
}

export async function getMyEventRequests() {
    const response = await apiRequest<BackendEventRequest[]>(
        "/api/event-requests?mine=true",
    );
    return response.data?.details ?? [];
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

export async function updateEvent(
    id: string,
    changes: {
        title?: string;
        description?: string;
        startsAt?: string;
        endsAt?: string;
        capacity?: number;
        removeCapacity?: boolean;
        advancePaymentRequired?: boolean;
        fees?: { name: string; price: number }[];
        categoryId?: number;
        venueId?: number;
    },
) {
    await apiRequest(`/api/events/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
    });
}

export async function deleteEvent(id: string) {
    await apiRequest(`/api/events/${id}`, { method: "DELETE" });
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
    venue: { name: string; address: string; description: string },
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

export async function createUser(user: {
    email: string;
    login: string;
    password: string;
    role: "USER" | "MODERATOR";
}) {
    await apiRequest("/api/users", {
        method: "POST",
        body: JSON.stringify(user),
    });
}

export async function setUserRole(id: string, role: "USER" | "MODERATOR") {
    await apiRequest(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
    });
}

export async function updateUserProfile(
    id: string,
    profile: { email?: string; login?: string },
) {
    await apiRequest(`/api/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(profile),
    });
}

export async function setUserActive(id: string, active: boolean) {
    await apiRequest(`/api/users/${id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ active }),
    });
}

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
