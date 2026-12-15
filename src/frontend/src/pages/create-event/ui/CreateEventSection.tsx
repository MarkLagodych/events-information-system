import type { VenueRecord, CategoryRecord, EventRecord, EventCreateData } from "../../../entities/catalog/index.ts";
import type { SuggestionDraft } from "../../../entities/suggestion/index.ts";
import { createEvent as createEventRequest, reloadPublicEvents } from "../../../features/manage-events/index.ts";
import { formatActionError } from "../../../shared/lib/errors.ts";
import { CreateEventPage } from "./CreateEventPage.tsx";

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
