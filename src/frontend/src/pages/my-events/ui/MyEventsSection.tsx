import type { EventRecord, VenueRecord, CategoryRecord } from "../../../entities/catalog/index.ts";
import { deleteEvent, reloadPublicEvents, updateEvent } from "../../../features/manage-events/index.ts";
import { formatActionError } from "../../../shared/lib/errors.ts";
import { MyEventsPage } from "./MyEventsPage.tsx";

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

function getOwnedEvents(
    events: EventRecord[],
    userId: string | undefined,
    myEventRequests: EventRecord[],
): EventRecord[] {
    const pendingRequestIds = new Set(
        myEventRequests
            .filter((req) => req.status === "Pending")
            .map((req) => req.id),
    );
    return events.filter(
        (event) => event.owner === userId && !pendingRequestIds.has(event.id),
    );
}

export interface MyEventsSectionProps {
    events: EventRecord[];
    userId: string | undefined;
    myEventRequests: EventRecord[];
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onSelectEvent: (eventId: string | null) => void;
    onRefreshMyEvents: () => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onFlash: (message: string) => void;
    currentTime: number;
}

export function MyEventsSection({
    events,
    userId,
    myEventRequests,
    venues,
    categories,
    onSelectEvent,
    onRefreshMyEvents,
    onEventsUpdated,
    onFlash,
    currentTime,
}: MyEventsSectionProps) {
    async function handleDeleteEvent(event: EventRecord) {
        if (!window.confirm(`Delete "${event.title}"?`)) return;

        try {
            await deleteEvent(event.id);
            await onRefreshMyEvents();
            await reloadPublicEvents(onEventsUpdated);
            onFlash("Event deleted.");
        } catch (error) {
            onFlash(formatActionError("Could not delete event", error));
        }
    }

    async function handleEditEvent(event: EventRecord) {
        try {
            await updateEvent(event.id, toEventUpdatePayload(event));
            await Promise.all([
                onRefreshMyEvents(),
                reloadPublicEvents(onEventsUpdated),
            ]);
            onFlash("Event updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update event", error));
        }
    }

    return (
        <MyEventsPage
            events={getOwnedEvents(events, userId, myEventRequests)}
            requests={myEventRequests}
            venues={venues}
            categories={categories}
            onOpen={onSelectEvent}
            onEdit={(event) => void handleEditEvent(event)}
            onDelete={(event) => void handleDeleteEvent(event)}
            currentTime={currentTime}
        />
    );
}
