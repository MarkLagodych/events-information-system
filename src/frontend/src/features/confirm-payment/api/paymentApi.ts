import { apiRequest } from "../../../shared/api/httpClient";
import { requestPage } from "../../../shared/api/pagination";
import type { PageParams, PageResult } from "../../../shared/api/types";

export interface PendingPaymentRecord {
    id: number;
    userId: string;
    userLogin: string;
    eventId: number;
    eventTitle: string;
    startsAt: string;
    ticketName: string;
    amount: number;
}

export async function getPendingPaymentsPage(
    params: PageParams,
): Promise<PageResult<PendingPaymentRecord>> {
    return await requestPage<PendingPaymentRecord>(
        "/api/event-registrations/pending-payments",
        false,
        params,
    );
}

export async function confirmEventRegistrationPayment(registrationId: number) {
    await apiRequest(`/api/event-registrations/${registrationId}`, false, { method: "PATCH" });
}
