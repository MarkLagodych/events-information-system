import { apiRequest } from "../../../shared/api/httpClient.ts";
import type { BackendRegistration, BackendEventRegistration, BackendEventRegistrationCount } from "./types.ts";
import type { PageParams, PageResult } from "../../../shared/api/types.ts";
import { withPagination, toPageResult } from "../../../shared/api/pagination.ts";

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

export async function getEventRegistrationCount(eventId: string) {
    const response = await apiRequest<BackendEventRegistrationCount>(
        `/api/events/${eventId}/registrations/count`,
    );
    return response.data?.details?.count ?? 0;
}
