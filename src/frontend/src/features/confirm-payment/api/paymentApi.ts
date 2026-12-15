import { apiRequest } from "../../../shared/api/httpClient";

export async function confirmEventRegistrationPayment(registrationId: number) {
    await apiRequest(`/api/event-registrations/${registrationId}`, {
        method: "PATCH",
    });
}
