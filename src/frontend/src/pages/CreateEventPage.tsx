import { useState } from "react";

import { SectionHeading } from "../components/nav.tsx";

import {
    CategoryRecord,
    EventCreateData,
    SuggestionDraft,
    TicketType,
    VenueRecord,
} from "../types.ts";

import {
    buttonPrimary,
    buttonSecondary,
    cardClass,
    Field,
    inputClass,
} from "../components/utils.tsx";

import { CategorySelector } from "../components/CategorySelector.tsx";

import { EventSuggestionDialog } from "../components/EventSuggestionDialog.tsx";

type EventFormState = {
    title: string;
    category: CategoryRecord | null;
    start: string;
    end: string;
    venue: string;
    address: string;
    venueId: number | null;
    capacity: number | string;
    advancePaymentRequired: boolean;
    ticketTypes: TicketType[];
    description: string;
};

export function CreateEventPage(
    { venues, categories, onCreate, onSuggest }: {
        venues: VenueRecord[];
        categories: CategoryRecord[];
        onCreate: (data: EventCreateData) => void | Promise<void>;
        onSuggest: (suggestion: SuggestionDraft) => void;
    },
) {
    return (
        <>
            <SectionHeading
                eyebrow="Event Manager"
                title="Create a New Event"
                text="After saving, the event will be sent to the moderator for approval."
                action={null}
            />
            <CreateEventForm
                venues={venues}
                categories={categories}
                onCreate={onCreate}
                onSuggest={onSuggest}
            />
        </>
    );
}

function CreateEventForm(
    { venues, categories, onCreate, onSuggest }: {
        venues: VenueRecord[];
        categories: CategoryRecord[];
        onCreate: (data: EventCreateData) => void | Promise<void>;
        onSuggest: (suggestion: SuggestionDraft) => void;
    },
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
    const [suggestionType, setSuggestionType] = useState<
        SuggestionDraft["kind"] | null
    >(null);
    const approvedVenues = venues.filter((venue) => venue.status === "Approved");
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const selectedVenue = venues.find((venue) => venue.name === form.venue);

    function set<K extends keyof EventFormState>(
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

    function submitEvent(event: React.SubmitEvent<HTMLFormElement>) {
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

    return (
        <>
            <form onSubmit={submitEvent} className={`${cardClass} p-6 sm:p-8`}>
                <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Event Title" className="md:col-span-full">
                        <input
                            required
                            value={form.title}
                            onChange={(event) => set("title", event.target.value)}
                            className={inputClass}
                            placeholder="E.g., Frontend Meetup"
                        />
                    </Field>
                    <div className="space-y-2 md:col-span-full">
                        <Field label="Category">
                            <CategorySelector
                                displayType="select"
                                onSelect={(category) => set("category", category)}
                                categoriesById={categoriesById}
                            />
                        </Field>
                        <button
                            type="button"
                            onClick={() => setSuggestionType("category")}
                            className={buttonSecondary}
                        >
                            Suggest Category
                        </button>
                    </div>
                    <Field label="Start Date and Time">
                        <input
                            type="datetime-local"
                            required
                            value={form.start}
                            onChange={(event) => set("start", event.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="End Date and Time">
                        <input
                            type="datetime-local"
                            required
                            value={form.end}
                            onChange={(event) => set("end", event.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <div className="space-y-2">
                        <Field label="Venue">
                            <select
                                required
                                value={form.venueId ?? ""}
                                onChange={(event) => {
                                    const venueId = Number(event.target.value);
                                    const venue = venues.find((item) => item.id === venueId);
                                    setForm((prev) => ({
                                        ...prev,
                                        venueId,
                                        venue: venue?.name ?? "",
                                        address: venue?.address ?? prev.address,
                                    }));
                                }}
                                className={inputClass}
                            >
                                <option value="">Select a venue</option>
                                {approvedVenues.map((venue) => (
                                    <option key={venue.id} value={venue.id}>
                                        {venue.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <button
                            type="button"
                            onClick={() => setSuggestionType("venue")}
                            className={buttonSecondary}
                        >
                            Suggest Venue
                        </button>
                    </div>
                    <Field label="Capacity">
                        <input
                            type="number"
                            min="1"
                            value={form.capacity}
                            onChange={(event) => set("capacity", event.target.value)}
                            className={inputClass}
                            placeholder="Leave empty for unlimited"
                        />
                    </Field>
                    <label className="flex items-center gap-3 md:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.advancePaymentRequired}
                            onChange={(event) =>
                                set("advancePaymentRequired", event.target.checked)}
                        />
                        <span className="text-sm font-bold text-slate-700">
                            Require advance payment
                        </span>
                    </label>
                    <TicketTypesEditor
                        ticketTypes={form.ticketTypes}
                        onAdd={() =>
                            setForm((prev) => ({
                                ...prev,
                                ticketTypes: [...prev.ticketTypes, { name: "", price: "" }],
                            }))}
                        onUpdate={updateTicketType}
                        onRemove={(index) =>
                            setForm((prev) => ({
                                ...prev,
                                ticketTypes: prev.ticketTypes.filter(
                                    (_, ticketIndex) => ticketIndex !== index,
                                ),
                            }))}
                    />
                    <div className="md:col-span-2">
                        <Field label="Description">
                            <textarea
                                value={form.description}
                                onChange={(event) => set("description", event.target.value)}
                                className={`${inputClass} min-h-32`}
                                placeholder="Describe the program and important details..."
                            />
                        </Field>
                    </div>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                    <button className={buttonPrimary}>
                        Save and Submit for Approval
                    </button>
                </div>
            </form>
            {suggestionType && (
                <EventSuggestionDialog
                    type={suggestionType}
                    categories={categories}
                    categoriesById={categoriesById}
                    onClose={() => setSuggestionType(null)}
                    onSuggest={(suggestion) => {
                        onSuggest(suggestion);
                        setSuggestionType(null);
                    }}
                />
            )}
        </>
    );
}

function TicketTypesEditor(
    { ticketTypes, onAdd, onUpdate, onRemove }: {
        ticketTypes: TicketType[];
        onAdd: () => void;
        onUpdate: (index: number, key: "name" | "price", value: string) => void;
        onRemove: (index: number) => void;
    },
) {
    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-bold text-slate-700">
                    Ticket Categories and Prices
                </span>
                <button
                    type="button"
                    onClick={onAdd}
                    className={`${buttonSecondary} w-full sm:w-auto`}
                >
                    + Add Ticket Type
                </button>
            </div>
            {ticketTypes.length === 0 && (
                <p className="text-sm text-slate-500">
                    Free to register (no ticket categories)
                </p>
            )}
            {ticketTypes.map((ticket, index) => (
                <div
                    key={index}
                    className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"
                >
                    <Field label={`Category ${index + 1}`}>
                        <input
                            required
                            aria-label={`Ticket type ${index + 1} name`}
                            value={ticket.name}
                            onChange={(event) => onUpdate(index, "name", event.target.value)}
                            className={inputClass}
                            placeholder="For example: General admission"
                        />
                    </Field>
                    <Field label={`Price ${index + 1}`}>
                        <div className="flex items-center gap-2">
                            <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                aria-label={`Ticket type ${index + 1} price`}
                                value={ticket.price}
                                onChange={(event) => onUpdate(index, "price", event.target.value)}
                                className={inputClass}
                                placeholder="250"
                            />
                            <span className="shrink-0 font-bold text-slate-700">€</span>
                        </div>
                    </Field>
                    <button
                        type="button"
                        onClick={() => onRemove(index)}
                        className={`${buttonSecondary} sm:col-span-2`}
                        aria-label={`Remove ticket type ${index + 1}`}
                    >
                        Remove
                    </button>
                </div>
            ))}
        </div>
    );
}
