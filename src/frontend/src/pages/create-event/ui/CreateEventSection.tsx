import type { VenueRecord, CategoryRecord, EventCreateData } from "../../../entities/catalog";
import type { SuggestionDraft } from "../../../entities/suggestion";
import { createEvent as createEventRequest } from "../../../features/manage-events";
import { formatActionError } from "../../../shared/lib/errors";
import { CreateEventPage } from "./CreateEventPage";

interface CreateEventSectionProps {
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onSuggest: (suggestion: SuggestionDraft) => Promise<void>;
    refreshCatalog: () => Promise<void>;
    onNavigate: (nextPage: string) => void;
}

export function CreateEventSection({
    venues,
    categories,
    onSuggest,
    refreshCatalog,
    onNavigate,
}: CreateEventSectionProps) {
    async function handleCreate(data: EventCreateData) {
        const categoryId = data.category?.id;
        const venueId = data.venueId;
        const venue = venues.find((item) => item.id === venueId);
        if (!categoryId || !venueId || !venue) {
            window.alert("Choose an available category and venue.");
            return;
        }
        try {
            await createEventRequest(data, categoryId, venueId);
            await refreshCatalog();
            window.alert("Event created and submitted for approval.");
            onNavigate("events");
        } catch (error) {
            window.alert(formatActionError("Could not create event", error));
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
