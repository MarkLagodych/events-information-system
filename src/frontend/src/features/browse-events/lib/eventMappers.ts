import type { EventRecord, CategoryRecord } from "../../../entities/catalog";
import type { AuthenticatedUser } from "../../../entities/user";
import { categoryAndDescendantIds } from "../../../entities/catalog";

function matchesSearchQuery(
    event: EventRecord,
    normalizedQuery: string,
): boolean {
    const searchableText =
        `${event.title} ${event.category} ${event.venue} ${event.address} ${event.description}`
            .toLowerCase();
    return searchableText.includes(normalizedQuery);
}

export function resolveDisplayEvents(
    events: EventRecord[],
    user: AuthenticatedUser | null,
): EventRecord[] {
    if (!user) return events;

    return events.map((event) =>
        event.owner === user.id ? { ...event, organizer: user.login } : event,
    );
}

export function filterVisibleEvents(
    displayEvents: EventRecord[],
    query: string,
    category: CategoryRecord | null,
    categories: CategoryRecord[],
    canModerate: boolean,
): EventRecord[] {
    const normalizedQuery = query.toLowerCase();
    const matchingCategoryIds = category == null
        ? null
        : categoryAndDescendantIds(category, categories);

    return displayEvents.filter((event) =>
        matchesSearchQuery(event, normalizedQuery) &&
        (matchingCategoryIds == null ||
            matchingCategoryIds.has(event.categoryId)) &&
        (event.status === "Approved" || canModerate)
    );
}
