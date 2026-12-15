import { apiRequest } from "../../../shared/api/httpClient.ts";
import type { BackendCategory, BackendVenue, BackendEvent } from "./types.ts";
import { responseItems, withPagination, toPageResult } from "../../../shared/api/pagination.ts";
import type { PageParams, PageResult } from "../../../shared/api/types.ts";
import type { VenueRecord, EventRecord } from "../model/types.ts";
import { formatStatus } from "../../../shared/lib/status.ts";
import { toEventRecord } from "../lib/eventMapper.ts";

export async function loadPublicData() {
    const [categoriesResponse, venuesResponse, eventsResponse] = await Promise
        .all([
            apiRequest<BackendCategory[] | { content?: BackendCategory[]; }>(
                "/api/categories",
            ),
            apiRequest<BackendVenue[] | { content?: BackendVenue[]; }>(
                "/api/venues",
            ),
            apiRequest<BackendEvent[] | { content?: BackendEvent[]; }>(
                "/api/events",
            ),
        ]);

    return {
        categories: responseItems(categoriesResponse),
        venues: responseItems(venuesResponse),
        events: responseItems(eventsResponse),
    };
}

export async function getVenuesPage(
    params: PageParams,
): Promise<PageResult<VenueRecord>> {
    const response = await apiRequest<{
        content?: VenueRecord[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(withPagination("/api/venues", params));
    return toPageResult(response, (venue) => ({
        ...venue,
        status: formatStatus(venue.status),
    }));
}

export async function getEventsPage(
    params: PageParams,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): Promise<PageResult<EventRecord>> {
    const response = await apiRequest<{
        content?: BackendEvent[];
        number?: number;
        totalPages?: number;
        totalElements?: number;
    }>(withPagination("/api/events", params));
    return toPageResult(response, (event) => toEventRecord(event, categoriesById, venuesById));
}
