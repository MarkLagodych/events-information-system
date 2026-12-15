import { useEffect, useState } from "react";
import { ModerationPage } from "../pages/ModerationPage.tsx";
import { PaymentPage } from "../pages/PaymentPage.tsx";
import { UsersPage } from "../pages/UsersPage.tsx";
import { useServerPage } from "../appData/useServerPage.ts";
import {
    approveCategoryRequest,
    approveEventRequest,
    approveVenueRequest,
    confirmEventRegistrationPayment,
    createUser as createUserRequest,
    getEventRegistrationsPage,
    getVenuesPage,
    loadPublicData,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    setUserActive,
    setUserRole,
    updateUserProfile,
    updateVenue,
} from "../services/api.ts";
import { EventRecord, Suggestion, UserRecord, VenueRecord } from "../types.ts";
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

export interface PaymentsSectionProps {
    events: EventRecord[];
    onFlash: (message: string) => void;
}

export function PaymentsSection({ events, onFlash }: PaymentsSectionProps) {
    const paymentsPage = useServerPage(getEventRegistrationsPage, 10);
    const [paidFeeIds, setPaidFeeIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        let active = true;
        loadPublicData()
            .then((publicData) => {
                if (!active) return;
                setPaidFeeIds(extractPaidFeeIds(publicData.events));
            })
            .catch((error: unknown) => {
                if (active) {
                    onFlash(formatActionError("Could not load payments", error));
                }
            });

        return () => {
            active = false;
        };
    }, [onFlash]);

    useEffect(() => {
        if (paymentsPage.error) {
            onFlash(
                formatActionError("Could not load payments", paymentsPage.error),
            );
        }
    }, [paymentsPage.error, onFlash]);

    async function confirmPayment(registrationId: number) {
        try {
            await confirmEventRegistrationPayment(registrationId);
            paymentsPage.reload();
            onFlash("Payment confirmed.");
        } catch (error) {
            onFlash(formatActionError("Could not confirm payment", error));
        }
    }

    return (
        <PaymentPage
            registrations={paymentsPage.items}
            loading={paymentsPage.loading}
            events={events}
            paidFeeIds={paidFeeIds}
            currentPage={paymentsPage.page}
            totalPages={paymentsPage.totalPages}
            totalItems={paymentsPage.totalItems}
            onPageChange={paymentsPage.setPage}
            onConfirmPayment={(registrationId) => void confirmPayment(registrationId)}
        />
    );
}

export interface UsersSectionProps {
    users: UserRecord[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onReloadUsers: () => void;
    onFlash: (message: string) => void;
}

export function UsersSection({
    users,
    currentPage,
    totalPages,
    totalItems,
    onPageChange,
    onReloadUsers,
    onFlash,
}: UsersSectionProps) {
    async function createAdminUser(details: {
        login: string;
        email: string;
        password: string;
        role: "USER" | "MODERATOR";
    }) {
        try {
            await createUserRequest(details);
            onReloadUsers();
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
            onReloadUsers();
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
            onReloadUsers();
            onFlash("User role updated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user role", error));
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            onReloadUsers();
            onFlash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            onFlash(formatActionError("Could not update user status", error));
        }
    }

    return (
        <UsersPage
            users={users}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={onPageChange}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    );
}
