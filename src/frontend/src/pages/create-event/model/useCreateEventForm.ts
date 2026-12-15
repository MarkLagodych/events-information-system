import { useState } from "react";
import type { SubmitEvent } from "react";
import type { EventCreateData, VenueRecord } from "../../../entities/catalog";

type EventFormState = Omit<EventCreateData, "capacity" | "address" | "price"> & {
    capacity: number | string;
    address: string;
};

export function useCreateEventForm(
    venues: VenueRecord[],
    onCreate: (data: EventCreateData) => void | Promise<void>,
) {
    const [form, setForm] = useState<EventFormState>({
        title: "",
        category: null,
        start: "",
        end: "",
        venue: venues[0]?.name || "",
        venueId: venues[0]?.id ?? null,
        address: venues[0]?.address || "",
        capacity: 100,
        advancePaymentRequired: false,
        ticketTypes: [],
        description: "",
    });
    const selectedVenue = venues.find((venue) => venue.name === form.venue);

    function setField<K extends keyof EventFormState>(
        key: K,
        value: EventFormState[K],
    ) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    function updateTicketType(index: number, key: "name" | "price", value: string) {
        setForm((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.map((ticket, ticketIndex) =>
                ticketIndex === index ? { ...ticket, [key]: value } : ticket
            ),
        }));
    }

    function submitEvent(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        onCreate({
            ...form,
            start: new Date(form.start).toISOString(),
            end: new Date(form.end).toISOString(),
            address: selectedVenue?.address || form.address,
            capacity: form.capacity === "" ? null : Number(form.capacity),
            price: form.ticketTypes.map((ticket) => `${ticket.name}: ${ticket.price}`)
                .join(" · "),
        });
    }

    function selectVenue(venueId: number) {
        const venue = venues.find((item) => item.id === venueId);
        setForm((prev) => ({
            ...prev,
            venueId,
            venue: venue?.name ?? "",
            address: venue?.address ?? prev.address,
        }));
    }

    function addTicketType() {
        setForm((prev) => ({
            ...prev,
            ticketTypes: [...prev.ticketTypes, { name: "", price: "" }],
        }));
    }

    function removeTicketType(index: number) {
        setForm((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.filter((
                _,
                ticketIndex,
            ) => ticketIndex !== index),
        }));
    }

    return {
        form,
        setField,
        selectVenue,
        addTicketType,
        updateTicketType,
        removeTicketType,
        submitEvent,
    };
}
