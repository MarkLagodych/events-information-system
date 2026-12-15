import { apiRequest } from "../../../shared/api/httpClient.ts";

export async function registerForEvent(
    eventId: string,
    eventFeeId: number | null,
) {
    const response = await apiRequest<{ id: number; }>(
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
