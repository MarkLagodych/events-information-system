import type { ServerPage } from "../../../shared/api/types";
import type { SubmitEvent } from "react";
import type { EventRecord, VenueRecord } from "../../../entities/catalog";
import type { Suggestion } from "../../../entities/suggestion";
import { useState } from "react";
import type { VenueDraft } from "../../../features/moderate-requests";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import {
    ApprovedVenuesPanel,
    EditVenueDialog,
    PendingEventsPanel,
    SuggestionRequestsPanel,
} from "../../../features/moderate-requests";

type ModerationPageProps = {
    events: EventRecord[];
    venuesPage: ServerPage<VenueRecord>;
    suggestions: Suggestion[];
    onReviewSuggestion: (suggestion: Suggestion, approved: boolean) => void;
    onApproveEvent: (id: string) => void;
    onRejectEvent: (id: string) => void;
    onDeleteVenue: (venue: VenueRecord) => void;
    onUpdateVenue: (
        venue: VenueRecord,
        changes: Pick<VenueRecord, "name" | "address" | "description">,
    ) => void;
};

export function ModerationPage({
    events,
    venuesPage,
    suggestions,
    onReviewSuggestion,
    onApproveEvent,
    onRejectEvent,
    onUpdateVenue,
    onDeleteVenue,
}: ModerationPageProps) {
    const [editingVenue, setEditingVenue] = useState<VenueRecord | null>(null);
    const [venueDraft, setVenueDraft] = useState<VenueDraft>({
        name: "",
        address: "",
        description: "",
    });

    function editVenue(venue: VenueRecord) {
        setEditingVenue(venue);
        setVenueDraft({
            name: venue.name,
            address: venue.address,
            description: venue.description || "",
        });
    }

    function saveVenue(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = venueDraft.name.trim();
        const address = venueDraft.address.trim();
        if (!editingVenue || !name || !address) return;
        onUpdateVenue(editingVenue, {
            name,
            address,
            description: venueDraft.description.trim(),
        });
        setEditingVenue(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="System Moderation"
                text="Review event, venue, and category requests. Approved venues can be updated here."
                action={null}
            />
            <div className="grid gap-6 xl:grid-cols-2">
                <PendingEventsPanel
                    events={events}
                    onApprove={onApproveEvent}
                    onReject={onRejectEvent}
                />
                <ApprovedVenuesPanel
                    venuesPage={venuesPage}
                    onEdit={editVenue}
                    onDelete={onDeleteVenue}
                />
                <SuggestionRequestsPanel
                    suggestions={suggestions}
                    onReview={onReviewSuggestion}
                />
            </div>
            {editingVenue && (
                <EditVenueDialog
                    draft={venueDraft}
                    setDraft={setVenueDraft}
                    onSubmit={saveVenue}
                    onClose={() => setEditingVenue(null)}
                />
            )}
        </>
    );
}
