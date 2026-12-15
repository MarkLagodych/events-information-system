import type { Dispatch, SetStateAction } from "react";
import type { EventRecord, TicketType } from "../../../entities/catalog/index.ts";
import { useState } from "react";
import { cancelEventRegistration, registerForEvent as sendEventRegistration } from "../api/registrationApi.ts";
import { getErrorMessage } from "../../../shared/lib/errors.ts";
import { removeId, appendUniqueId } from "../../../shared/lib/ids.ts";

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
        return "Payment pending. You can register after the administrator confirms it.";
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
    registeredIds: string[];
    registrationIds: Record<string, number>;
    pendingPaymentIds: string[];
    setRegisteredIds: Dispatch<SetStateAction<string[]>>;
    setCalendarIds: Dispatch<SetStateAction<string[]>>;
    setRegistrationIds: Dispatch<
        SetStateAction<Record<string, number>>
    >;
    setPendingPaymentIds: Dispatch<SetStateAction<string[]>>;
    setEvents: Dispatch<SetStateAction<EventRecord[]>>;
    refreshEventAttendees: (eventIds: string[]) => Promise<void>;
    currentTime: number;
    flash: (message: string) => void;
}

interface UseEventRegistrationReturn {
    registrationEvent: EventRecord | undefined;
    selectedTicketType: string;
    setSelectedTicketType: Dispatch<SetStateAction<string>>;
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
        if (blockReason) return flash(blockReason);

        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
    }

    async function unregisterFromEvent(eventId: string) {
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
        flash(
            "Registration cancelled. The event was removed from your calendar.",
        );
    }

    function applyConfirmedRegistration(
        eventId: string,
        requiresPayment: boolean,
    ) {
        if (requiresPayment) {
            setPendingPaymentIds((prev) => appendUniqueId(prev, eventId));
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
            flash(
                `Registration saved, but attendee count could not be refreshed: ${getErrorMessage(error)
                }`,
            );
        });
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

        applyConfirmedRegistration(registrationEvent.id, paymentRequired);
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
