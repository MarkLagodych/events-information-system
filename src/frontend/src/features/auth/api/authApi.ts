import type { Credentials } from "../model/types";
import type { AuthenticatedUser } from "../../../entities/user";
import { apiRequest, authTokenKey, clearSavedToken } from "../../../shared/api/httpClient";

export async function authenticate(
    mode: "login" | "register",
    credentials: Credentials,
): Promise<{ token: string; user: AuthenticatedUser }> {
    const body = mode === "login"
        ? (credentials.email.includes("@")
            ? { email: credentials.email, password: credentials.password }
            : { login: credentials.email, password: credentials.password })
        : credentials;

    const response = await apiRequest<string>(`/api/auth/${mode}`, false, {
        method: "POST",
        body: JSON.stringify(body),
    });
    const token = response.data?.details;
    if (typeof token !== "string" || !token) {
        throw new Error("The backend did not return an authentication token.");
    }

    const profileResponse = await apiRequest<AuthenticatedUser>(
        "/api/users/me",
        false,
        {
            headers: { Authorization: `Bearer ${token}` },
        },
    );
    const user = profileResponse.data?.details;
    if (!user) throw new Error("The backend did not return a user profile.");

    window.localStorage.setItem(authTokenKey, token);
    return { token, user };
}

export async function logout() {
    await apiRequest("/api/auth/logout", false, { method: "POST" });
    clearSavedToken();
}

export async function getCurrentUser(token: string) {
    const response = await apiRequest<AuthenticatedUser>("/api/users/me", false, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data?.details;
}
