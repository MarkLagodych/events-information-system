import { apiRequest } from "../../../shared/api/httpClient";
import type {
    BackendEventRegistration,
    BackendEventRegistrationCount,
    BackendRegistration,
} from "./types";
import type { PageParams, PageResult } from "../../../shared/api/types";
import { fetchAllPages, requestPage } from "../../../shared/api/pagination";

export async function getMyRegistrations(token: string) {
    const registrations = await fetchAllPages<BackendRegistration>(
        "/api/event-registrations?mine=true",
        false,
        { headers: { Authorization: `Bearer ${token}` } },
    );
    return registrations.map((registration) => ({
        eventId: String(registration.eventId),
        registrationId: registration.id,
        eventFeeId: registration.eventFeeId,
        paymentConfirmedAt: registration.paymentConfirmedAt,
    }));
}

export async function getEventRegistrations(eventId: string) {
    return await fetchAllPages<BackendEventRegistration>(
        `/api/events/${eventId}/registrations`,
        false,
    );
}

export async function getAllEventRegistrations() {
    return await fetchAllPages<BackendEventRegistration>(
        "/api/event-registrations?mine=false",
        false,
    );
}

export async function getAttendeesPage(eventId: string, params: PageParams) {
    return await requestPage<BackendEventRegistration>(
        `/api/events/${eventId}/registrations`,
        false,
        params,
    );
}

export async function getEventRegistrationsPage(
    params: PageParams,
): Promise<PageResult<BackendEventRegistration>> {
    return await requestPage<BackendEventRegistration>(
        "/api/event-registrations?mine=false",
        false,
        params,
    );
}

export async function getEventRegistrationCount(eventId: string) {
    const response = await apiRequest<BackendEventRegistrationCount>(
        `/api/events/${eventId}/registrations/count`,
        true,
    );
    return response.data?.details?.count ?? 0;
}
