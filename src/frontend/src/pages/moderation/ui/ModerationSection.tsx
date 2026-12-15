import type { Suggestion } from "../../../entities/suggestion/index.ts";
import { approveVenueRequest, rejectVenueRequest, approveCategoryRequest, rejectCategoryRequest, approveEventRequest, rejectEventRequest, updateVenue } from "../../../features/moderate-requests/index.ts";
import type { EventRecord, VenueRecord } from "../../../entities/catalog/index.ts";
import { useServerPage } from "../../../shared/api/useServerPage.ts";
import { getVenuesPage } from "../../../entities/catalog/index.ts";
import { useEffect } from "react";
import { formatActionError } from "../../../shared/lib/errors.ts";
import { ModerationPage } from "./ModerationPage.tsx";

function promptRejectionReason(
    promptMessage: string,
    onFlash: (message: string) => void,
): string | null {
    const reason = window.prompt(promptMessage);
    if (reason == null) return null;

    const trimmed = reason.trim();
    if (!trimmed) {
        onFlash("A rejection reason is required.");
        return null;
    }

    return trimmed;
}

async function submitSuggestionDecision(
    suggestion: Suggestion,
    approved: boolean,
    rejectionReason: string,
): Promise<void> {
    if (suggestion.requestType === "venue") {
        await (
            approved
                ? approveVenueRequest(suggestion.requestId)
                : rejectVenueRequest(suggestion.requestId, rejectionReason)
        );
    } else {
        await (
            approved
                ? approveCategoryRequest(suggestion.requestId)
                : rejectCategoryRequest(suggestion.requestId, rejectionReason)
        );
    }
}

export interface ModerationSectionProps {
    pendingEvents: EventRecord[];
    suggestions: Suggestion[];
    onRefreshModerationData: () => Promise<void>;
    onFlash: (message: string) => void;
}

export function ModerationSection({
    pendingEvents,
    suggestions,
    onRefreshModerationData,
    onFlash,
}: ModerationSectionProps) {
    const venuesPage = useServerPage(getVenuesPage, 10);

    useEffect(() => {
        if (venuesPage.error) {
            onFlash(formatActionError("Could not load venues", venuesPage.error));
        }
    }, [venuesPage.error, onFlash]);

    async function decideEventRequest(id: string, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = promptRejectionReason(
                "Enter a reason for rejecting this event request:",
                onFlash,
            );
            if (reason == null) return;
            rejectionReason = reason;
        }

        try {
            if (approved) await approveEventRequest(id);
            else await rejectEventRequest(id, rejectionReason);
            await onRefreshModerationData();
            onFlash(approved ? "Event approved." : "Event request rejected.");
        } catch (error) {
            onFlash(formatActionError("Could not update event request", error));
        }
    }

    async function reviewSuggestion(suggestion: Suggestion, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = promptRejectionReason(
                "Enter a reason for rejecting this request:",
                onFlash,
            );
            if (reason == null) return;
            rejectionReason = reason;
        }

        try {
            await submitSuggestionDecision(suggestion, approved, rejectionReason);
            await onRefreshModerationData();
            onFlash(approved ? "Request approved." : "Request rejected.");
        } catch (error) {
            onFlash(formatActionError("Could not update request", error));
        }
    }

    async function saveVenue(
        venue: VenueRecord,
        changes: Pick<VenueRecord, "name" | "address" | "description">,
    ) {
        try {
            await updateVenue(venue.id, changes);
            venuesPage.reload();
            await onRefreshModerationData();
            onFlash("Venue updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update venue", error));
        }
    }

    return (
        <ModerationPage
            events={pendingEvents}
            venues={venuesPage.items}
            venuesPage={venuesPage.page}
            venuesTotalPages={venuesPage.totalPages}
            venuesTotalItems={venuesPage.totalItems}
            onVenuesPageChange={venuesPage.setPage}
            suggestions={suggestions}
            onReviewSuggestion={reviewSuggestion}
            onApproveEvent={(id) => void decideEventRequest(id, true)}
            onRejectEvent={(id) => void decideEventRequest(id, false)}
            onUpdateVenue={saveVenue}
        />
    );
}
