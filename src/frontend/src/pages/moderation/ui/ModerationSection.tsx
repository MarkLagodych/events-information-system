import type { Suggestion } from "../../../entities/suggestion";
import {
    approveCategoryRequest,
    ApprovedCategoriesPanel,
    approveEventRequest,
    approveVenueRequest,
    deleteVenue,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    updateVenue,
} from "../../../features/moderate-requests";
import type { CategoryRecord, EventRecord, VenueRecord } from "../../../entities/catalog";
import { useServerPage } from "../../../shared/api/useServerPage";
import { getVenuesPage } from "../../../entities/catalog";
import { useEffect } from "react";
import { formatActionError } from "../../../shared/lib/errors";
import { ModerationPage } from "./ModerationPage";

function promptRejectionReason(promptMessage: string): string | null {
    const reason = window.prompt(promptMessage);
    if (reason == null) return null;

    const trimmed = reason.trim();
    if (!trimmed) {
        window.alert("A rejection reason is required.");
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

interface ModerationSectionProps {
    pendingEvents: EventRecord[];
    categories: CategoryRecord[];
    suggestions: Suggestion[];
    onRefreshModerationData: () => Promise<void>;
}

export function ModerationSection({
    pendingEvents,
    categories,
    suggestions,
    onRefreshModerationData,
}: ModerationSectionProps) {
    const venuesPage = useServerPage(getVenuesPage, 10);

    useEffect(() => {
        if (venuesPage.error) {
            window.alert(formatActionError("Could not load venues", venuesPage.error));
        }
    }, [venuesPage.error]);

    async function decideEventRequest(id: string, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = promptRejectionReason(
                "Enter a reason for rejecting this event request:",
            );
            if (reason == null) return;
            rejectionReason = reason;
        }

        try {
            if (approved) await approveEventRequest(id);
            else await rejectEventRequest(id, rejectionReason);
            await onRefreshModerationData();
            window.alert(approved ? "Event approved." : "Event request rejected.");
        } catch (error) {
            window.alert(formatActionError("Could not update event request", error));
        }
    }

    async function reviewSuggestion(suggestion: Suggestion, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = promptRejectionReason(
                "Enter a reason for rejecting this request:",
            );
            if (reason == null) return;
            rejectionReason = reason;
        }

        try {
            await submitSuggestionDecision(suggestion, approved, rejectionReason);
            await onRefreshModerationData();
            venuesPage.reload();
            window.alert(approved ? "Request approved." : "Request rejected.");
        } catch (error) {
            window.alert(formatActionError("Could not update request", error));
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
            window.alert("Venue updated.");
        } catch (error) {
            window.alert(formatActionError("Could not update venue", error));
        }
    }

    async function removeVenue(venue: VenueRecord) {
        if (!window.confirm(`Delete venue "${venue.name}"?`)) return;
        try {
            await deleteVenue(venue.id);
            venuesPage.reload();
            await onRefreshModerationData();
            window.alert("Venue deleted.");
        } catch (error) {
            window.alert(formatActionError("Could not delete venue", error));
        }
    }
    return (
        <>
            <ModerationPage
                events={pendingEvents}
                venuesPage={venuesPage}
                suggestions={suggestions}
                onReviewSuggestion={reviewSuggestion}
                onApproveEvent={(id) => void decideEventRequest(id, true)}
                onRejectEvent={(id) => void decideEventRequest(id, false)}
                onUpdateVenue={saveVenue}
                onDeleteVenue={removeVenue}
            />
            <ApprovedCategoriesPanel categories={categories} refresh={onRefreshModerationData} />
        </>
    );
}
