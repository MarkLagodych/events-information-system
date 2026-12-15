import { apiRequest } from "../../../shared/api/httpClient";

export async function createUser(user: {
    email: string;
    login: string;
    password: string;
    role: "USER" | "MODERATOR";
}) {
    await apiRequest("/api/users", false, {
        method: "POST",
        body: JSON.stringify(user),
    });
}

export async function setUserRole(id: string, role: "USER" | "MODERATOR") {
    await apiRequest(`/api/users/${id}/role`, false, {
        method: "PATCH",
        body: JSON.stringify({ role }),
    });
}

export async function updateUserProfile(
    id: string,
    profile: { email?: string; login?: string; },
) {
    await apiRequest(`/api/users/${id}`, false, {
        method: "PATCH",
        body: JSON.stringify(profile),
    });
}

export async function setUserActive(id: string, active: boolean) {
    await apiRequest(`/api/users/${id}/active`, false, {
        method: "PATCH",
        body: JSON.stringify({ active }),
    });
}
