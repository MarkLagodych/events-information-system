import { useCallback, useEffect, useState } from "react";
import {
    cancelEventRegistration,
    createCategoryRequest,
    createVenueRequest,
    getMyEventRequests,
    getMySuggestionRequests,
    loadModerationQueue,
    loadPublicData,
    registerForEvent as sendEventRegistration,
} from "./services/api.ts";
import { toEventRecord } from "./services/eventMapper.ts";
import { getErrorMessage, indexCatalogLookups } from "./appData/helpers.ts";
import { mapCatalogData } from "./appData/catalogMappers.ts";
import { mapModerationSuggestions, mapMySuggestions } from "./appData/suggestionMappers.ts";
import { PublicDataResponse } from "./appData/types.ts";

import {
    EventRecord,
    PendingSuggestion,
    Suggestion,
    SuggestionDraft,
    TicketType,
} from "./types.ts";

export { formatStatus } from "./appData/helpers.ts";
export {
    filterVisibleEvents,
    mapCatalogData,
    mapEventFeedback,
    resolveDisplayEvents,
} from "./appData/catalogMappers.ts";
export { mapModerationSuggestions, mapMySuggestions } from "./appData/suggestionMappers.ts";
export { useCurrentTime, useNotice } from "./appData/useUiHooks.ts";
export { useAdminUsers } from "./appData/useAdminUsers.ts";
export { useAuthSession } from "./appData/useAuthSession.ts";
export { useCatalogData } from "./appData/useCatalogData.ts";

interface UseEventRegistrationParams {
    events: EventRecord[];
    isRegistered: boolean;
    registeredIds: string[];
    registrationIds: Record<string, number>;
    pendingPaymentIds: string[];
    setRegisteredIds: React.Dispatch<React.SetStateAction<string[]>>;
    setCalendarIds: React.Dispatch<React.SetStateAction<string[]>>;
    setRegistrationIds: React.Dispatch<
        React.SetStateAction<Record<string, number>>
    >;
    setPendingPaymentIds: React.Dispatch<React.SetStateAction<string[]>>;
    setEvents: React.Dispatch<React.SetStateAction<EventRecord[]>>;
    refreshEventAttendees: (eventIds: string[]) => Promise<void>;
    currentTime: number;
    flash: (message: string) => void;
}

interface UseEventRegistrationReturn {
    registrationEvent: EventRecord | undefined;
    selectedTicketType: string;
    setSelectedTicketType: React.Dispatch<React.SetStateAction<string>>;
    paymentRequired: boolean;
    selectedTicket: TicketType | undefined;
    registerForEvent: (event: EventRecord) => void | Promise<void>;
    confirmRegistration: () => Promise<void>;
    cancelRegistration: () => void;
}

export function useEventRegistration({
    events,
    isRegistered,
    registeredIds,
    registrationIds,
    pendingPaymentIds,
    setRegisteredIds,
    setCalendarIds,
    setRegistrationIds,
    setPendingPaymentIds,
    setEvents,
    refreshEventAttendees,
    currentTime,
    flash,
}: UseEventRegistrationParams): UseEventRegistrationReturn {
    const [registrationEventId, setRegistrationEventId] = useState<
        string | null
    >(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");

    const registrationEvent = events.find((event) => event.id === registrationEventId);
    const selectedTicket = registrationEvent?.ticketTypes.find(
        (ticket) => ticket.name === selectedTicketType,
    );
    const paymentRequired = registrationEvent?.advancePaymentRequired === true &&
        selectedTicket != null &&
        selectedTicket.price.trim().toLowerCase() !== "free";

    function registerForEvent(event: EventRecord) {
        if (!isRegistered) {
            return flash("Sign in to register for an event.");
        }
        if (registeredIds.includes(event.id)) {
            return cancelRegistration(event.id);
        }
        if (pendingPaymentIds.includes(event.id)) {
            return flash(
                "Payment pending. You can register after the administrator confirms it.",
            );
        }
        if (new Date(event.start).getTime() <= currentTime) {
            return flash("Registration is closed for this event.");
        }
        if (event.capacity != null && event.attendees >= event.capacity) {
            return flash("This event has reached its capacity.");
        }
        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
    }

    async function cancelRegistration(eventId: string) {
        const registrationId = registrationIds[eventId];
        if (!registrationId) return;
        try {
            await cancelEventRegistration(registrationId);
        } catch (error) {
            flash(
                `Could not unregister from event: ${getErrorMessage(error)}`,
            );
            return;
        }
        setRegisteredIds((prev) => prev.filter((id) => id !== eventId));
        setCalendarIds((prev) => prev.filter((id) => id !== eventId));
        setRegistrationIds((prev) => {
            const next = { ...prev };
            delete next[eventId];
            return next;
        });
        setEvents((prev) =>
            prev.map((event) =>
                event.id === eventId
                    ? { ...event, attendees: Math.max(0, event.attendees - 1) }
                    : event
            )
        );
        flash(
            "Registration cancelled. The event was removed from your calendar.",
        );
    }

    async function confirmRegistration() {
        if (!registrationEvent) return;
        if (registrationEvent.ticketTypes.length > 0 && !selectedTicket?.id) {
            flash("This event has no selectable ticket type.");
            return;
        }
        if (
            registrationEvent.capacity != null &&
            registrationEvent.attendees >= registrationEvent.capacity
        ) {
            setRegistrationEventId(null);
            flash("This event has reached its capacity.");
            return;
        }
        try {
            const registrationId = await sendEventRegistration(
                registrationEvent.id,
                selectedTicket?.id ?? null,
            );
            if (registrationId == null) {
                throw new Error(
                    "The backend did not return a registration ID.",
                );
            }
            setRegistrationIds((prev) => ({
                ...prev,
                [registrationEvent.id]: registrationId,
            }));
        } catch (error) {
            flash(
                `Could not register for event: ${getErrorMessage(error)}`,
            );
            return;
        }
        if (paymentRequired) {
            setPendingPaymentIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
        } else {
            setRegisteredIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
            setCalendarIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
        }
        if (!paymentRequired) {
            setEvents((prev) =>
                prev.map((event) =>
                    event.id === registrationEvent.id
                        ? { ...event, attendees: event.attendees + 1 }
                        : event
                )
            );
            void refreshEventAttendees([registrationEvent.id]).catch(
                (error: Error) => {
                    flash(
                        `Registration saved, but attendee count could not be refreshed: ${error.message}`,
                    );
                },
            );
        }
        setRegistrationEventId(null);
        flash(
            paymentRequired
                ? "Payment pending. The event will be added after administrator approval."
                : "Registration confirmed. The event was added to your calendar.",
        );
    }

    return {
        registrationEvent,
        selectedTicketType,
        setSelectedTicketType,
        paymentRequired,
        selectedTicket,
        registerForEvent,
        confirmRegistration,
        cancelRegistration: () => setRegistrationEventId(null),
    };
}

interface UseModerationAndSuggestionsParams {
    canModerate: boolean;
    isRegistered: boolean;
    isUser: boolean;
    page: string;
    categoryIds: Record<string, number>;
    applyPublicCatalog: (
        publicData: PublicDataResponse,
        preserveAttendees?: boolean,
    ) => ReturnType<typeof mapCatalogData>;
    flash: (message: string) => void;
}

export function useModerationAndSuggestions({
    canModerate,
    isRegistered,
    isUser,
    page,
    categoryIds,
    applyPublicCatalog,
    flash,
}: UseModerationAndSuggestionsParams) {
    const [pendingEvents, setPendingEvents] = useState<EventRecord[]>([]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [mySuggestions, setMySuggestions] = useState<PendingSuggestion[]>([]);
    const [mySuggestionsLoading, setMySuggestionsLoading] = useState(false);
    const [mySuggestionsError, setMySuggestionsError] = useState("");
    const [myEventRequests, setMyEventRequests] = useState<EventRecord[]>([]);

    const refreshModerationData = useCallback(async () => {
        const [queue, publicData] = await Promise.all([
            loadModerationQueue(),
            loadPublicData(),
        ]);
        const { categoriesById, venuesById, categoryNames } = applyPublicCatalog(
            publicData,
            true,
        );
        setPendingEvents(
            queue.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
        );
        setSuggestions(mapModerationSuggestions(queue, categoryNames));
    }, [applyPublicCatalog]);

    const refreshMySuggestions = useCallback(async () => {
        setMySuggestionsLoading(true);
        setMySuggestionsError("");
        try {
            const requests = await getMySuggestionRequests();
            setMySuggestions(mapMySuggestions(requests, categoryIds));
        } catch (error) {
            const message = getErrorMessage(error);
            setMySuggestionsError(message);
            throw error;
        } finally {
            setMySuggestionsLoading(false);
        }
    }, [categoryIds]);

    const refreshMyEventRequests = useCallback(async () => {
        const [requests, publicData] = await Promise.all([
            getMyEventRequests(),
            loadPublicData(),
        ]);
        const { categoriesById, venuesById } = indexCatalogLookups(publicData);
        setMyEventRequests(
            requests.map((request) => ({
                ...toEventRecord(request, categoriesById, venuesById),
                rejectionReason: request.rejectionReason,
            })),
        );
    }, []);

    useEffect(() => {
        if (canModerate && page === "moderation") {
            refreshModerationData().catch((error: Error) => {
                flash(`Could not load moderation requests: ${error.message}`);
            });
        }
    }, [page, canModerate, refreshModerationData, flash]);

    useEffect(() => {
        if (isRegistered && page === "suggest") {
            refreshMySuggestions().catch((error: Error) => {
                flash(
                    `Could not load your pending suggestions: ${error.message}`,
                );
            });
        }
    }, [page, isRegistered, refreshMySuggestions, flash]);

    useEffect(() => {
        if (isRegistered && page === "my-events") {
            refreshMyEventRequests().catch((error: Error) => {
                flash(`Could not load your event requests: ${error.message}`);
            });
        }
    }, [page, isRegistered, refreshMyEventRequests, flash]);

    async function submitSuggestion(suggestion: SuggestionDraft) {
        try {
            if (suggestion.kind === "venue") {
                await createVenueRequest({
                    name: suggestion.name.trim(),
                    address: suggestion.address?.trim() ?? "",
                    description: suggestion.description?.trim() ?? "",
                });
            } else {
                await createCategoryRequest(
                    suggestion.name.trim(),
                    suggestion.parentId ?? null,
                );
            }
            flash("Request submitted for moderator review.");
            if (isUser) {
                void refreshMySuggestions().catch((error: Error) => {
                    flash(
                        `Request submitted, but your pending list could not be refreshed: ${error.message}`,
                    );
                });
            }
        } catch (error) {
            flash(
                `Could not submit request: ${getErrorMessage(error)}`,
            );
        }
    }

    return {
        pendingEvents,
        suggestions,
        mySuggestions,
        mySuggestionsLoading,
        mySuggestionsError,
        myEventRequests,
        refreshModerationData,
        refreshMyEventRequests,
        submitSuggestion,
    };
}
