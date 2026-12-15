import { apiRequest } from "../../../shared/api/httpClient";
import { withPagination, toPageResult } from "../../../shared/api/pagination";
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

export async function getPendingPaymentsPage(params: PageParams): Promise<PageResult<PendingPaymentRecord>> {
    const response = await apiRequest<{
        content: PendingPaymentRecord[];
        number: number;
        totalPages: number;
        totalElements: number;
    }>(withPagination("/api/event-registrations/pending-payments", params));
    return toPageResult(response, payment => payment);
}

export async function confirmEventRegistrationPayment(registrationId: number) {
    await apiRequest(`/api/event-registrations/${registrationId}`, { method: "PATCH" });
}
