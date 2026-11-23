import type { BackendCategory, BackendEvent, BackendVenue, EventRecord } from "../types.ts";

export function toEventRecord(
    event: BackendEvent,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): EventRecord {
    const category = categoriesById.get(event.categoryId);
    const parentCategory = category?.parentId == null
        ? category
        : categoriesById.get(category.parentId);
    const venue = venuesById.get(event.venueId);
    const ticketTypes = event.fees.map((fee) => ({
        id: fee.id,
        name: fee.name,
        price: fee.price === 0
            ? "Free"
            : `${fee.price.toLocaleString("en-US", {
                minimumFractionDigits: Number.isInteger(fee.price) ? 0 : 2,
                maximumFractionDigits: 2,
            })} €`,
    }));

    return {
        id: String(event.id),
        title: event.title,
        category: parentCategory?.name ?? category?.name ?? "Uncategorized",
        subcategory: category?.parentId == null ? null : category.name,
        start: event.startsAt,
        end: event.endsAt,
        venue: venue?.name ?? "Unknown venue",
        address: venue?.address ?? "",
        capacity: event.capacity,
        attendees: 0,
        ticketTypes,
        price: ticketTypes.length
            ? ticketTypes.map((ticket) => `${ticket.name}: ${ticket.price}`).join(" · ")
            : "Free to register",
        status: event.status.charAt(0) + event.status.slice(1).toLowerCase(),
        organizer: "Organizer",
        description: event.description,
        rating: null,
        reviews: [],
        owner: event.organizerId,
    };
}

export function formatEventDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}
