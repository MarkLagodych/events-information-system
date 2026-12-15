import { apiRequest } from "../../../shared/api/httpClient";
import type { BackendCategory, BackendEvent, BackendVenue } from "./types";
import { fetchAllPages, requestPage, responseItems } from "../../../shared/api/pagination";
import type { PageParams, PageResult } from "../../../shared/api/types";
import type { EventRecord, VenueRecord } from "../model/types";
import { formatStatus } from "../../../shared/lib/status";
import { toEventRecord } from "../lib/eventMapper";

export async function loadPublicData() {
    const [categoriesResponse, venues, events] = await Promise.all([
        apiRequest<BackendCategory[]>("/api/categories", true),
        fetchAllPages<BackendVenue>("/api/venues", true),
        fetchAllPages<BackendEvent>("/api/events", true),
    ]);
    return { categories: responseItems(categoriesResponse), venues, events };
}

export async function getVenuesPage(
    params: PageParams,
): Promise<PageResult<VenueRecord>> {
    const page = await requestPage<VenueRecord>("/api/venues", true, params);
    return {
        ...page,
        items: page.items.map((venue) => ({
            ...venue,
            status: formatStatus(venue.status),
        })),
    };
}

export async function getEventsPage(
    params: PageParams,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): Promise<PageResult<EventRecord>> {
    const page = await requestPage<BackendEvent>("/api/events", true, params);
    return {
        ...page,
        items: page.items.map((event) => toEventRecord(event, categoriesById, venuesById)),
    };
}

export async function getEvent(
    eventId: string,
    categoriesById: Map<number, BackendCategory>,
    venuesById: Map<number, BackendVenue>,
): Promise<EventRecord> {
    const response = await apiRequest<BackendEvent>(
        `/api/events/${encodeURIComponent(eventId)}`,
        true,
    );
    if (!response.data?.details) throw new Error("Event not found.");
    return toEventRecord(response.data.details, categoriesById, venuesById);
}
