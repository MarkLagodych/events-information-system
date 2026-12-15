import type { RegistrationState } from "../../../entities/registration";
import type { Dispatch, SetStateAction } from "react";
import type { EventRecord } from "../../../entities/catalog";
import { useState } from "react";
import {
    cancelEventRegistration,
    registerForEvent as sendEventRegistration,
} from "../api/registrationApi";
import { getErrorMessage } from "../../../shared/lib/errors";
import { appendUniqueId, removeId } from "../../../shared/lib/ids";

function getRegistrationBlockReason({
    event,
    isRegistered,
    pendingPaymentIds,
    currentTime,
}: {
    event: EventRecord;
    isRegistered: boolean;
    pendingPaymentIds: string[];
    currentTime: number;
}): string | null {
    if (!isRegistered) return "Sign in to register for an event.";
    if (pendingPaymentIds.includes(event.id)) {
        return "Payment pending. You can register after the payment is confirmed.";
    }
    if (new Date(event.start).getTime() <= currentTime) {
        return "Registration is closed for this event.";
    }
    if (event.capacity != null && event.attendees >= event.capacity) {
        return "This event has reached its capacity.";
    }
    return null;
}

interface UseEventRegistrationParams {
    events: EventRecord[];
    isRegistered: boolean;
    registrations: RegistrationState;
    setEvents: Dispatch<SetStateAction<EventRecord[]>>;
    refreshEventAttendees: (eventIds: string[]) => Promise<void>;
    currentTime: number;
}

export function useEventRegistration({
    events,
    isRegistered,
    registrations,
    setEvents,
    refreshEventAttendees,
    currentTime,
}: UseEventRegistrationParams) {
    const { registeredIds, registrationIds, pendingPaymentIds } = registrations.state;
    const {
        setRegisteredIds,
        setCalendarIds,
        setRegistrationIds,
        setPendingPaymentIds,
    } = registrations.actions;
    const [registrationEventId, setRegistrationEventId] = useState<string | null>(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");

    const registrationEvent = events.find((event) => event.id === registrationEventId);

    const selectedTicket = registrationEvent?.ticketTypes.find(
        (ticket) => ticket.name === selectedTicketType,
    );

    const paymentRequired = registrationEvent?.advancePaymentRequired === true &&
        selectedTicket != null &&
        selectedTicket.price.trim().toLowerCase() !== "free";

    function registerForEvent(event: EventRecord) {
        if (isRegistered && registeredIds.includes(event.id)) {
            return unregisterFromEvent(event.id);
        }

        const blockReason = getRegistrationBlockReason({
            event,
            isRegistered,
            pendingPaymentIds,
            currentTime,
        });
        if (blockReason) return window.alert(blockReason);

        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
    }

    async function unregisterFromEvent(eventId: string) {
        const registrationId = registrationIds[eventId];
        if (!registrationId) return;
        try {
            await cancelEventRegistration(registrationId);
        } catch (error) {
            window.alert(
                `Could not unregister from event: ${getErrorMessage(error)}`,
            );
            return;
        }
        setRegisteredIds((prev) => removeId(prev, eventId));
        setCalendarIds((prev) => removeId(prev, eventId));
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
        window.alert(
            "Registration cancelled. The event was removed from your calendar.",
        );
    }

    function applyConfirmedRegistration(
        eventId: string,
        requiresPayment: boolean,
    ) {
        if (requiresPayment) {
            setPendingPaymentIds((prev) => appendUniqueId(prev, eventId));
            void refreshEventAttendees([eventId]);
            return;
        }

        setRegisteredIds((prev) => appendUniqueId(prev, eventId));
        setCalendarIds((prev) => appendUniqueId(prev, eventId));
        setEvents((prev) =>
            prev.map((event) =>
                event.id === eventId ? { ...event, attendees: event.attendees + 1 } : event
            )
        );
        void refreshEventAttendees([eventId]).catch((error: unknown) => {
            window.alert(
                `Registration saved, but attendee count could not be refreshed: ${
                    getErrorMessage(error)
                }`,
            );
        });
    }

    async function confirmRegistration() {
        if (!registrationEvent) return;
        if (registrationEvent.ticketTypes.length > 0 && !selectedTicket?.id) {
            window.alert("This event has no selectable ticket type.");
            return;
        }
        if (
            registrationEvent.capacity != null &&
            registrationEvent.attendees >= registrationEvent.capacity
        ) {
            setRegistrationEventId(null);
            window.alert("This event has reached its capacity.");
            return;
        }

        try {
            const registrationId = await sendEventRegistration(
                registrationEvent.id,
                selectedTicket?.id ?? null,
            );

            if (registrationId == null) {
                window.alert(
                    "Could not register for event: The backend did not return a registration ID.",
                );
                return;
            }

            setRegistrationIds((prev) => ({
                ...prev,
                [registrationEvent.id]: registrationId,
            }));
        } catch (error) {
            window.alert(
                `Could not register for event: ${getErrorMessage(error)}`,
            );
            return;
        }

        applyConfirmedRegistration(registrationEvent.id, paymentRequired);
        setRegistrationEventId(null);
        window.alert(
            paymentRequired
                ? "Payment pending. The event will be added after payment confirmation."
                : "Registration confirmed. The event was added to your calendar.",
        );
    }

    return {
        registrationEvent,
        selectedTicketType,
        setSelectedTicketType,
        registerForEvent,
        confirmRegistration,
        cancelRegistration: () => setRegistrationEventId(null),
    };
}
