import { apiRequest } from "../../../shared/api/httpClient";
import type { BackendRegistration, BackendEventRegistration, BackendEventRegistrationCount } from "./types";
import type { PageParams, PageResult } from "../../../shared/api/types";
import { withPagination, toPageResult, fetchAllPages } from "../../../shared/api/pagination";

export async function getMyRegistrations(token: string) {
    const registrations = await fetchAllPages<BackendRegistration>("/api/event-registrations?mine=true", { headers: { Authorization: `Bearer ${token}` } });
    return registrations.map((registration) => ({
        eventId: String(registration.eventId),
        registrationId: registration.id,
        eventFeeId: registration.eventFeeId,
        paymentConfirmedAt: registration.paymentConfirmedAt,
    }));
}

export async function getEventRegistrations(eventId: string) {
    return fetchAllPages<BackendEventRegistration>(`/api/events/${eventId}/registrations`);
}

export async function getAllEventRegistrations() {
    return fetchAllPages<BackendEventRegistration>("/api/event-registrations?mine=false");
}

export async function getAttendeesPage(eventId: string, params: PageParams) {
    return toPageResult(await apiRequest<{ content: BackendEventRegistration[]; number: number; totalPages: number; totalElements: number; }>(withPagination(`/api/events/${eventId}/registrations`, params)), item => item);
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
