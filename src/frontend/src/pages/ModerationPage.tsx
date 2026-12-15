import { useState } from "react";
import { EventRecord, Suggestion, VenueRecord } from "../types.ts";
import { SectionHeading } from "../components/nav.tsx";
import { EditVenueDialog, VenueDraft } from "../components/EditVenueDialog.tsx";
import {
    ApprovedVenuesPanel,
    PendingEventsPanel,
    SuggestionRequestsPanel,
} from "../components/ModerationPanels.tsx";

type ModerationPageProps = {
    events: EventRecord[];
    venues: VenueRecord[];
    venuesPage: number;
    venuesTotalPages: number;
    venuesTotalItems: number;
    onVenuesPageChange: (page: number) => void;
    suggestions: Suggestion[];
    onReviewSuggestion: (suggestion: Suggestion, approved: boolean) => void;
    onApproveEvent: (id: string) => void;
    onRejectEvent: (id: string) => void;
    onUpdateVenue: (
        venue: VenueRecord,
        changes: Pick<VenueRecord, "name" | "address" | "description">,
    ) => void;
};

export function ModerationPage({
    events,
    venues,
    venuesPage,
    venuesTotalPages,
    venuesTotalItems,
    onVenuesPageChange,
    suggestions,
    onReviewSuggestion,
    onApproveEvent,
    onRejectEvent,
    onUpdateVenue,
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

    function saveVenue(event: React.SubmitEvent<HTMLFormElement>) {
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
                    venues={venues}
                    venuesPage={venuesPage}
                    venuesTotalPages={venuesTotalPages}
                    venuesTotalItems={venuesTotalItems}
                    onVenuesPageChange={onVenuesPageChange}
                    onEdit={editVenue}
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
