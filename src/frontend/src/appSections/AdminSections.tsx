import { useCallback, useEffect, useState } from "react";
import { ModerationPage } from "../pages/ModerationPage.tsx";
import { PaymentPage } from "../pages/PaymentPage.tsx";
import { UsersPage } from "../pages/UsersPage.tsx";
import {
    approveCategoryRequest,
    approveEventRequest,
    approveVenueRequest,
    confirmEventRegistrationPayment,
    createUser as createUserRequest,
    getAllEventRegistrations,
    getUsers,
    loadPublicData,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    setUserActive,
    setUserRole,
    updateUserProfile,
    updateVenue,
} from "../services/api.ts";
import {
    BackendEventRegistration,
    EventRecord,
    Suggestion,
    UserRecord,
    VenueRecord,
} from "../types.ts";
import { formatActionError } from "./helpers.ts";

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

function extractPaidFeeIds(
    publicEvents: Awaited<ReturnType<typeof loadPublicData>>["events"],
): Set<number> {
    return new Set(
        publicEvents.flatMap((event) =>
            event.advancePaymentRequired
                ? event.fees
                    .filter((fee) => fee.price > 0)
                    .map((fee) => fee.id)
                : []
        ),
    );
}

export interface ModerationSectionProps {
    pendingEvents: EventRecord[];
    venues: VenueRecord[];
    suggestions: Suggestion[];
    onRefreshModerationData: () => Promise<void>;
    onFlash: (message: string) => void;
}

export function ModerationSection({
    pendingEvents,
    venues,
    suggestions,
    onRefreshModerationData,
    onFlash,
}: ModerationSectionProps) {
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
            await onRefreshModerationData();
            onFlash("Venue updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update venue", error));
        }
    }

    return (
        <ModerationPage
            events={pendingEvents}
            venues={venues}
            suggestions={suggestions}
            onReviewSuggestion={reviewSuggestion}
            onApproveEvent={(id) => void decideEventRequest(id, true)}
            onRejectEvent={(id) => void decideEventRequest(id, false)}
            onUpdateVenue={saveVenue}
        />
    );
}

export interface PaymentsSectionProps {
    events: EventRecord[];
    onFlash: (message: string) => void;
}

export function PaymentsSection({ events, onFlash }: PaymentsSectionProps) {
    const [registrations, setRegistrations] = useState<
        BackendEventRegistration[]
    >([]);
    const [paidFeeIds, setPaidFeeIds] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState(true);

    const refreshPayments = useCallback(async () => {
        setLoading(true);
        try {
            const [items, publicData] = await Promise.all([
                getAllEventRegistrations(),
                loadPublicData(),
            ]);
            setRegistrations(items);
            setPaidFeeIds(extractPaidFeeIds(publicData.events));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshPayments().catch((error: unknown) => {
            onFlash(formatActionError("Could not load payments", error));
        });
    }, [refreshPayments, onFlash]);

    async function confirmPayment(registrationId: number) {
        try {
            await confirmEventRegistrationPayment(registrationId);
            await refreshPayments();
            onFlash("Payment confirmed.");
        } catch (error) {
            onFlash(formatActionError("Could not confirm payment", error));
        }
    }

    return (
        <PaymentPage
            registrations={registrations}
            loading={loading}
            events={events}
            paidFeeIds={paidFeeIds}
            onConfirmPayment={(registrationId) => void confirmPayment(registrationId)}
        />
    );
}

export interface UsersSectionProps {
    users: UserRecord[];
    onUsersUpdated: (users: UserRecord[]) => void;
    onFlash: (message: string) => void;
}

export function UsersSection({ users, onUsersUpdated, onFlash }: UsersSectionProps) {
    async function createAdminUser(details: {
        login: string;
        email: string;
        password: string;
        role: "USER" | "MODERATOR";
    }) {
        try {
            await createUserRequest(details);
            onUsersUpdated(await getUsers());
            onFlash("User account created.");
        } catch (error) {
            onFlash(formatActionError("Could not create user", error));
        }
    }

    async function changeUserProfile(
        target: UserRecord,
        email: string,
        login: string,
    ) {
        try {
            await updateUserProfile(target.id, { email, login });
            onUsersUpdated(await getUsers());
            onFlash("User profile updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user profile", error));
        }
    }

    async function changeUserRole(
        target: UserRecord,
        nextRole: "USER" | "MODERATOR",
    ) {
        try {
            await setUserRole(target.id, nextRole);
            onUsersUpdated(await getUsers());
            onFlash("User role updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user role", error));
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            onUsersUpdated(await getUsers());
            onFlash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user status", error));
        }
    }

    return (
        <UsersPage
            users={users}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    );
}
