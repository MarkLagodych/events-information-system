import type { ApiResponse } from "./types";

export const authTokenKey = "eventis-auth-token";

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
        /^\/api\/users\/[^/]+\/public$/.test(requestPath) ||
        requestPath === "/api/categories" ||
        requestPath === "/api/venues" ||
        requestPath === "/api/events" ||
        /^\/api\/events\/[^/]+(?:\/(?:comments|reviews(?:\/average)?|registrations\/count))?$/.test(requestPath) ||
        /^\/api\/venues\/[^/]+$/.test(requestPath)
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

export function getSavedToken() {
    return window.localStorage.getItem(authTokenKey);
}

export function clearSavedToken() {
    window.localStorage.removeItem(authTokenKey);
}
