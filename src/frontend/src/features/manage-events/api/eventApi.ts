import type { EventCreateData } from "../../../entities/catalog/index.ts";
import { apiRequest } from "../../../shared/api/httpClient.ts";

export async function createEvent(
    data: EventCreateData,
    categoryId: number,
    venueId: number,
) {
    const fees = data.ticketTypes.map((ticket) => {
        const normalizedPrice = ticket.price.replace(/,/g, ".").trim();
        const price = Number(normalizedPrice);
        return { name: ticket.name, price };
    });
    if (fees.some((fee) => !Number.isFinite(fee.price) || fee.price < 0)) {
        throw new Error("Ticket prices must be a non-negative number.");
    }

    await apiRequest("/api/event-requests", {
        method: "POST",
        body: JSON.stringify({
            title: data.title,
            description: data.description,
            startsAt: data.start,
            endsAt: data.end,
            capacity: data.capacity,
            advancePaymentRequired: data.advancePaymentRequired,
            fees,
            categoryId,
            venueId,
        }),
    });
}

export async function updateEvent(
    id: string,
    changes: {
        title?: string;
        description?: string;
        startsAt?: string;
        endsAt?: string;
        capacity?: number;
        removeCapacity?: boolean;
        advancePaymentRequired?: boolean;
        fees?: { name: string; price: number; }[];
        categoryId?: number;
        venueId?: number;
    },
) {
    await apiRequest(`/api/events/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
    });
}

export async function deleteEvent(id: string) {
    await apiRequest(`/api/events/${id}`, { method: "DELETE" });
}
