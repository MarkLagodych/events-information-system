import { CreateEventPage } from "../pages/CreateEventPage.tsx";
import { MyEventsPage } from "../pages/MyEventsPage.tsx";
import { createEvent as createEventRequest, deleteEvent, updateEvent } from "../services/api.ts";
import {
    CategoryRecord,
    EventCreateData,
    EventRecord,
    SuggestionDraft,
    VenueRecord,
} from "../types.ts";
import { formatActionError, reloadPublicEvents } from "./helpers.ts";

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

export interface CreateEventSectionProps {
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onSuggest: (suggestion: SuggestionDraft) => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onNavigate: (nextPage: string) => void;
    onFlash: (message: string) => void;
}

export function CreateEventSection({
    venues,
    categories,
    onSuggest,
    onEventsUpdated,
    onNavigate,
    onFlash,
}: CreateEventSectionProps) {
    async function handleCreate(data: EventCreateData) {
        const categoryId = data.category?.id;
        const venueId = data.venueId;
        const venue = venues.find((item) => item.id === venueId);
        if (!categoryId || !venueId || !venue) {
            onFlash("Choose an available category and venue.");
            return;
        }
        try {
            await createEventRequest(data, categoryId, venueId);
            await reloadPublicEvents(onEventsUpdated);
            onFlash("Event created and submitted for approval.");
            onNavigate("events");
        } catch (error) {
            onFlash(formatActionError("Could not create event", error));
        }
    }

    return (
        <CreateEventPage
            venues={venues}
            categories={categories}
            onSuggest={onSuggest}
            onCreate={handleCreate}
        />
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
