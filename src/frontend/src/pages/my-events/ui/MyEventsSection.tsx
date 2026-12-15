import { useCallback } from "react";
import { getMyEventRequestsPage } from "../../../features/manage-events";
import { toEventRecord } from "../../../entities/catalog";
import type { BackendCategory, BackendVenue } from "../../../entities/catalog";
import type { PageParams } from "../../../shared/api/types";
import { useServerPage } from "../../../shared/api/useServerPage";
import type { CategoryRecord, EventRecord, VenueRecord } from "../../../entities/catalog";
import { deleteEvent, updateEvent } from "../../../features/manage-events";
import { formatActionError } from "../../../shared/lib/errors";
import { MyEventsPage } from "./MyEventsPage";

function parseTicketPrice(price: string): number {
    return Number(price.replace(/,/g, ".").replace(/[^0-9.]/g, ""));
}

function toEventUpdatePayload(event: EventRecord) {
    return {
        title: event.title,
        description: event.description,
        startsAt: event.start,
        endsAt: event.end,
        capacity: event.capacity ?? undefined,
        removeCapacity: undefined,
        advancePaymentRequired: event.advancePaymentRequired,
        fees: event.ticketTypes.map((ticket) => ({
            name: ticket.name,
            price: parseTicketPrice(ticket.price),
        })),
        categoryId: event.categoryId,
        venueId: event.venueId,
    };
}

interface MyEventsSectionProps {
    events: EventRecord[];
    userId: string;
    lookups: {
        categoriesById: Map<number, BackendCategory>;
        venuesById: Map<number, BackendVenue>;
    };
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onSelectEvent: (eventId: string | null) => void;
    refreshCatalog: () => Promise<void>;
    currentTime: number;
}

export function MyEventsSection({
    events,
    userId,
    lookups,
    venues,
    categories,
    onSelectEvent,
    refreshCatalog,
    currentTime,
}: MyEventsSectionProps) {
    const fetcher = useCallback(async (params: PageParams) => {
        const result = await getMyEventRequestsPage(params);
        return {
            ...result,
            items: result.items.map((request) => ({
                ...toEventRecord(
                    request,
                    lookups.categoriesById,
                    lookups.venuesById,
                ),
                rejectionReason: request.rejectionReason,
            })),
        };
    }, [lookups]);
    const page = useServerPage(fetcher, 10, true, userId);
    const publicById = new Map(events.map((event) => [event.id, event]));
    const approved = page.items
        .filter((event) => event.status === "Approved")
        .map((event) => publicById.get(event.id) ?? event);
    const requests = page.items.filter((event) => event.status !== "Approved");
    async function handleDeleteEvent(event: EventRecord) {
        if (!window.confirm(`Delete "${event.title}"?`)) return;

        try {
            await deleteEvent(event.id);
            page.reload();
            await refreshCatalog();
            window.alert("Event deleted.");
        } catch (error) {
            window.alert(formatActionError("Could not delete event", error));
        }
    }

    async function handleEditEvent(event: EventRecord) {
        try {
            await updateEvent(event.id, toEventUpdatePayload(event));
            page.reload();
            await refreshCatalog();
            window.alert("Event updated.");
        } catch (error) {
            window.alert(formatActionError("Could not update event", error));
        }
    }

    return (
        <MyEventsPage
            events={approved}
            requests={requests}
            page={page}
            venues={venues}
            categories={categories}
            onOpen={onSelectEvent}
            onEdit={(event) => void handleEditEvent(event)}
            onDelete={(event) => void handleDeleteEvent(event)}
            currentTime={currentTime}
        />
    );
}
