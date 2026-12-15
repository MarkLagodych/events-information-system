import { apiRequest } from "../../../shared/api/httpClient";
import type { BackendCategory, BackendVenue, BackendEvent } from "./types";
import { responseItems, fetchAllPages, withPagination, toPageResult } from "../../../shared/api/pagination";
import type { PageParams, PageResult } from "../../../shared/api/types";
import type { VenueRecord, EventRecord } from "../model/types";
import { formatStatus } from "../../../shared/lib/status";
import { toEventRecord } from "../lib/eventMapper";

export async function loadPublicData() {
    const [categoriesResponse, venues, events] = await Promise.all([
        apiRequest<BackendCategory[]>("/api/categories"),
        fetchAllPages<BackendVenue>("/api/venues"),
        fetchAllPages<BackendEvent>("/api/events"),
    ]);
    return { categories: responseItems(categoriesResponse), venues, events };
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

export async function getEvent(eventId: string, categoriesById: Map<number, BackendCategory>, venuesById: Map<number, BackendVenue>): Promise<EventRecord> {
    const response = await apiRequest<BackendEvent>(`/api/events/${encodeURIComponent(eventId)}`);
    if (!response.data?.details) throw new Error("Event not found.");
    return toEventRecord(response.data.details, categoriesById, venuesById);
}
