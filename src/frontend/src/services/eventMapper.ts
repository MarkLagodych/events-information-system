import type {
    BackendCategory,
    BackendEvent,
    BackendVenue,
    EventRecord,
} from "../types.ts";
import { categoryPath } from "./category.ts";
import type { CategoryRecord } from "../types.ts";

export function toEventRecord(
    event: BackendEvent,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): EventRecord {
    const frontendCategoriesById = new Map<number, CategoryRecord>();
    categoriesById.forEach((item) => {
        const children = [...categoriesById.values()]
            .filter((candidate) => candidate.parentId === item.id)
            .map((candidate) => candidate.id);
        frontendCategoriesById.set(item.id, {
            id: item.id,
            name: item.name,
            parent: item.parentId,
            children,
        });
    });
    const frontendCategory = frontendCategoriesById.get(event.categoryId);
    const categoryName = frontendCategory
        ? categoryPath(frontendCategory, frontendCategoriesById)
        : "Uncategorized";
    const venue = venuesById.get(event.venueId);
    const ticketTypes = event.fees.map((fee) => ({
        id: fee.id,
        name: fee.name,
        price: fee.price === 0 ? "Free" : `${
            fee.price.toLocaleString("en-US", {
                minimumFractionDigits: Number.isInteger(fee.price) ? 0 : 2,
                maximumFractionDigits: 2,
            })
        } €`,
    }));

    return {
        id: String(event.id),
        title: event.title,
        category: categoryName,
        categoryId: event.categoryId,
        start: event.startsAt,
        end: event.endsAt,
        venue: venue?.name ?? "Unknown venue",
        venueId: event.venueId,
        address: venue?.address ?? "",
        capacity: event.capacity,
        attendees: 0,
        advancePaymentRequired: event.advancePaymentRequired,
        ticketTypes,
        price: ticketTypes.length
            ? ticketTypes.map((ticket) => `${ticket.name}: ${ticket.price}`)
                .join(" · ")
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
