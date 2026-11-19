import type {
    ApiResponse,
    AuthenticatedUser,
    BackendCategory,
    BackendEvent,
    BackendRegistration,
    BackendVenue,
    Credentials,
    EventCreateData,
} from "../types";

const authTokenKey = "eventis-auth-token";

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<ApiResponse<T>> {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    const token = window.localStorage.getItem(authTokenKey);
    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(path, { ...options, headers });
    const payload = await response.json().catch(() => null) as ApiResponse<T> | null;
    if (!response.ok) {
        throw new Error(
            payload?.error?.message ?? `Request failed with status ${response.status}.`,
        );
    }
    if (!payload) throw new Error("The backend returned an invalid response.");
    return payload;
}

export async function loadPublicData() {
    const [categoriesResponse, venuesResponse, eventsResponse] = await Promise.all([
        apiRequest<BackendCategory[]>("/api/categories"),
        apiRequest<BackendVenue[]>("/api/venues"),
        apiRequest<BackendEvent[]>("/api/events"),
    ]);

    return {
        categories: categoriesResponse.data?.details ?? [],
        venues: venuesResponse.data?.details ?? [],
        events: eventsResponse.data?.details ?? [],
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

    const profileResponse = await apiRequest<AuthenticatedUser>("/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
    });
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
    return (response.data?.details ?? []).map((registration) =>
        String(registration.eventId)
    );
}

export async function registerForEvent(eventId: string, eventFeeId: number) {
    await apiRequest(`/api/events/${eventId}/registrations`, {
        method: "POST",
        body: JSON.stringify({ eventFeeId }),
    });
}

export async function createEvent(data: EventCreateData, categoryId: number, venueId: number) {
    const fees = data.ticketTypes.map((ticket) => {
        const normalizedPrice = ticket.price.replace(/,/g, "").replace(/^CZK\s*/i, "").trim();
        const price = normalizedPrice.toLowerCase() === "free" ? 0 : Number(normalizedPrice);
        return { name: ticket.name, price };
    });
    if (fees.some((fee) => !Number.isFinite(fee.price) || fee.price < 0)) {
        throw new Error("Ticket prices must be a non-negative number or Free.");
    }

    await apiRequest("/api/event-requests", {
        method: "POST",
        body: JSON.stringify({
            title: data.title,
            description: data.description,
            startsAt: data.start,
            endsAt: data.end,
            capacity: data.capacity,
            advancePaymentRequired: fees.some((fee) => fee.price > 0),
            fees,
            categoryId,
            venueId,
        }),
    });
}
