import type { SubmitEvent } from "react";
import type { EventRecord, VenueRecord } from "../../../entities/catalog/index.ts";
import type { Suggestion } from "../../../entities/suggestion/index.ts";
import { useState } from "react";
import type { VenueDraft } from "../../../features/moderate-requests/index.ts";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading.tsx";
import { PendingEventsPanel, ApprovedVenuesPanel, SuggestionRequestsPanel, EditVenueDialog } from "../../../features/moderate-requests/index.ts";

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
