import type { ModerationQueueResponse, MySuggestionRequestsResponse } from "../api/responseTypes";
import type { PendingSuggestion, Suggestion } from "../../../entities/suggestion";
import { formatStatus } from "../../../shared/lib/status";

function invertCategoryIds(
    categoryIds: Record<string, number>,
): Map<number, string> {
    return new Map(
        Object.entries(categoryIds).map(([name, id]) => [id, name] as const),
    );
}

function mapVenueSuggestion(
    venue: ModerationQueueResponse["venues"][number],
): Suggestion {
    return {
        id: `venue-${venue.id}`,
        requestId: venue.id,
        requestType: "venue",
        kind: "venue",
        name: venue.name,
        address: venue.address,
        description: venue.description,
        proposedById: venue.proposedById,
        reviewedById: venue.reviewedById,
        status: venue.status,
        rejectionReason: venue.rejectionReason,
    };
}

function mapCategorySuggestion(
    item: ModerationQueueResponse["categories"][number],
    categoryNames: Map<number, string>,
): Suggestion {
    return {
        id: `category-${item.id}`,
        requestId: item.id,
        requestType: "category",
        kind: "category",
        name: item.name,
        parent: item.parentId == null ? undefined : categoryNames.get(item.parentId),
        proposedById: item.proposedById,
        reviewedById: item.reviewedById,
        status: item.status,
        rejectionReason: item.rejectionReason,
    };
}

function mapMyVenueSuggestion(
    venue: MySuggestionRequestsResponse["venues"][number],
): PendingSuggestion {
    return {
        id: `venue-${venue.id}`,
        kind: "venue",
        name: venue.name,
        address: venue.address,
        status: formatStatus(venue.status),
        rejectionReason: venue.rejectionReason?.trim() || null,
    };
}

function mapMyCategorySuggestion(
    item: MySuggestionRequestsResponse["categories"][number],
    categoryNameById: Map<number, string>,
): PendingSuggestion {
    return {
        id: `category-${item.id}`,
        kind: "category",
        name: item.name,
        parent: item.parentId == null
            ? undefined
            : categoryNameById.get(item.parentId) ?? "Parent category",
        status: formatStatus(item.status),
        rejectionReason: item.rejectionReason?.trim() || null,
    };
}

export function mapModerationSuggestions(
    queue: ModerationQueueResponse,
    categoryNames: Map<number, string>,
): Suggestion[] {
    return [
        ...queue.venues.map(mapVenueSuggestion),
        ...queue.categories.map((item) => mapCategorySuggestion(item, categoryNames)),
    ];
}

export function mapMySuggestions(
    requests: MySuggestionRequestsResponse,
    categoryIds: Record<string, number>,
): PendingSuggestion[] {
    const categoryNameById = invertCategoryIds(categoryIds);
    return [
        ...requests.venues.map(mapMyVenueSuggestion),
        ...requests.categories.map((item) => mapMyCategorySuggestion(item, categoryNameById)),
    ];
}
