import { useState } from "react";
import type { FormEvent } from "react";
import { categoryPath } from "../services/category.ts";
import type {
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
} from "./ui.tsx";
import { SectionHeading } from "./EventBrowsePages.tsx";

export function CreateEventPage(
    {
        venues,
        categories,
        onCreate,
        onSuggest,
    }: {
        venues: VenueRecord[];
        categories: CategoryRecord[];
        onCreate: (data: EventCreateData) => void | Promise<void>;
        onSuggest: (suggestion: SuggestionDraft) => void;
    },
) {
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
    const [form, setForm] = useState<EventFormState>({
        title: "",
        category: null,
        start: "",
        end: "",
        venue: venues[0]?.name || "",
        venueId: venues[0]?.id ?? null,
        address: venues[0]?.address || "",
        capacity: 100 as number | string,
        advancePaymentRequired: false,
        ticketTypes: [],
        description: "",
    });
    const [suggestionType, setSuggestionType] = useState<
        SuggestionDraft["kind"] | null
    >(null);
    const [suggestSubcategory, setSuggestSubcategory] = useState(false);
    const [suggestion, setSuggestion] = useState({
        name: "",
        address: "",
        description: "",
        parent: "",
        parentId: null as number | null,
    });

    const set = <K extends keyof EventFormState>(
        key: K,
        value: EventFormState[K],
    ) => setForm((prev) => ({ ...prev, [key]: value }));
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const updateTicketType = (
        index: number,
        key: "name" | "price",
        value: string,
    ) => setForm((prev) => ({
        ...prev,
        ticketTypes: prev.ticketTypes.map((ticket, ticketIndex) =>
            ticketIndex === index ? { ...ticket, [key]: value } : ticket
        ),
    }));
    const setSuggestionField = (
        key: keyof typeof suggestion,
        value: string,
    ) => setSuggestion((prev) => ({ ...prev, [key]: value }));
    const selectedVenue = venues.find((venue) => venue.name === form.venue);
    const approvedVenues = venues.filter((venue) =>
        venue.status === "Approved"
    );

    function openSuggestion(type: SuggestionDraft["kind"]) {
        setSuggestionType(type);
        setSuggestSubcategory(type === "subcategory");
        setSuggestion({
            name: "",
            address: "",
            description: "",
            parent: categories[0]
                ? categoryPath(categories[0], categoriesById)
                : "",
            parentId: categories[0]?.id ?? null,
        });
    }

    function submitSuggestionForm(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!suggestionType) return;
        const kind = suggestionType === "category" && suggestSubcategory
            ? "subcategory"
            : suggestionType;
        onSuggest({ kind, ...suggestion });
        setSuggestionType(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Event Manager"
                title="Create a New Event"
                text="After saving, the event will be sent to the moderator for approval."
                action={null}
            />
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onCreate({
                        ...form,
                        start: new Date(form.start).toISOString(),
                        end: new Date(form.end).toISOString(),
                        address: selectedVenue?.address || form.address,
                        capacity: form.capacity === ""
                            ? null
                            : Number(form.capacity),
                        price: form.ticketTypes.map((ticket) =>
                            `${ticket.name}: ${ticket.price}`
                        )
                            .join(" · "),
                    });
                }}
                className={`${cardClass} p-6 sm:p-8`}
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Event Title">
                        <input
                            required
                            value={form.title}
                            onChange={(e) => set("title", e.target.value)}
                            className={inputClass}
                            placeholder="E.g., Frontend Meetup"
                        />
                    </Field>
                    <div className="space-y-2">
                        <Field label="Category">
                            <select
                                required
                                value={form.category?.id ?? ""}
                                onChange={(e) => {
                                    const nextCategory = categories.find(
                                        (item) =>
                                            item.id === Number(e.target.value),
                                    ) ?? null;
                                    setForm((prev) => ({
                                        ...prev,
                                        category: nextCategory,
                                    }));
                                }}
                                className={inputClass}
                            >
                                <option value="">Select a category</option>
                                {categories.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {categoryPath(item, categoriesById)}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <button
                            type="button"
                            onClick={() => openSuggestion("category")}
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
                            onChange={(e) => set("start", e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="End Date and Time">
                        <input
                            type="datetime-local"
                            required
                            value={form.end}
                            onChange={(e) => set("end", e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <div className="space-y-2">
                        <Field label="Venue">
                            <select
                                required
                                value={form.venueId ?? ""}
                                onChange={(e) => {
                                    const venueId = Number(e.target.value);
                                    const venue = venues.find((item) =>
                                        item.id === venueId
                                    );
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
                            onClick={() => openSuggestion("venue")}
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
                            onChange={(e) => set("capacity", e.target.value)}
                            className={inputClass}
                            placeholder="Leave empty for unlimited"
                        />
                    </Field>
                    <label className="flex items-center gap-3 md:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.advancePaymentRequired}
                            onChange={(event) =>
                                set(
                                    "advancePaymentRequired",
                                    event.target.checked,
                                )}
                        />
                        <span className="text-sm font-bold text-slate-700">
                            Require advance payment
                        </span>
                    </label>
                    <div className="space-y-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-sm font-bold text-slate-700">
                                Ticket Categories and Prices
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    setForm((prev) => ({
                                        ...prev,
                                        ticketTypes: [...prev.ticketTypes, {
                                            name: "",
                                            price: "",
                                        }],
                                    }))}
                                className={`${buttonSecondary} w-full sm:w-auto`}
                            >
                                + Add Ticket Type
                            </button>
                        </div>
                        {form.ticketTypes.length === 0 && (
                            <p className="text-sm text-slate-500">
                                Free to register (no ticket categories)
                            </p>
                        )}
                        {form.ticketTypes.map((ticket, index) => (
                            <div
                                key={index}
                                className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"
                            >
                                <Field label={`Category ${index + 1}`}>
                                    <input
                                        required
                                        aria-label={`Ticket type ${
                                            index + 1
                                        } name`}
                                        value={ticket.name}
                                        onChange={(event) =>
                                            updateTicketType(
                                                index,
                                                "name",
                                                event.target.value,
                                            )}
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
                                            aria-label={`Ticket type ${
                                                index + 1
                                            } price`}
                                            value={ticket.price}
                                            onChange={(event) =>
                                                updateTicketType(
                                                    index,
                                                    "price",
                                                    event.target.value,
                                                )}
                                            className={inputClass}
                                            placeholder="250"
                                        />
                                        <span className="shrink-0 font-bold text-slate-700">
                                            €
                                        </span>
                                    </div>
                                </Field>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            ticketTypes: prev.ticketTypes
                                                .filter((_, ticketIndex) =>
                                                    ticketIndex !== index
                                                ),
                                        }))}
                                    className={`${buttonSecondary} sm:col-span-2`}
                                    aria-label={`Remove ticket type ${
                                        index + 1
                                    }`}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="md:col-span-2">
                        <Field label="Description">
                            <textarea
                                value={form.description}
                                onChange={(e) =>
                                    set("description", e.target.value)}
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
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="suggestion-title"
                        onSubmit={submitSuggestionForm}
                        className={`${cardClass} w-full max-w-lg space-y-4 p-6 shadow-2xl`}
                    >
                        <div>
                            <h2
                                id="suggestion-title"
                                className="text-xl font-black"
                            >
                                {suggestionType === "venue"
                                    ? "Suggest a Venue"
                                    : suggestionType === "category"
                                    ? suggestSubcategory
                                        ? "Suggest a Subcategory"
                                        : "Suggest a Category"
                                    : "Suggest a Subcategory"}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your suggestion will be sent to moderators for
                                review.
                            </p>
                        </div>
                        {suggestionType === "category" && (
                            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={suggestSubcategory}
                                    onChange={(event) =>
                                        setSuggestSubcategory(
                                            event.target.checked,
                                        )}
                                />
                                Add this as a subcategory
                            </label>
                        )}
                        {(suggestionType === "subcategory" ||
                            (suggestionType === "category" &&
                                suggestSubcategory)) && (
                            <Field label="Parent Category">
                                <select
                                    required
                                    value={suggestion.parentId ?? ""}
                                    onChange={(event) => {
                                        const parent = categories.find(
                                            (item) =>
                                                item.id ===
                                                    Number(event.target.value),
                                        );
                                        setSuggestion((prev) => ({
                                            ...prev,
                                            parent: parent
                                                ? categoryPath(
                                                    parent,
                                                    categoriesById,
                                                )
                                                : "",
                                            parentId: parent?.id ?? null,
                                        }));
                                    }}
                                    className={inputClass}
                                >
                                    {categories.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {categoryPath(item, categoriesById)}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        )}
                        <Field
                            label={suggestionType === "venue"
                                ? "Venue Name"
                                : suggestSubcategory
                                ? "Subcategory Name"
                                : "Category Name"}
                        >
                            <input
                                required
                                autoFocus
                                value={suggestion.name}
                                onChange={(event) =>
                                    setSuggestionField(
                                        "name",
                                        event.target.value,
                                    )}
                                className={inputClass}
                            />
                        </Field>
                        {suggestionType === "venue" && (
                            <>
                                <Field label="Address">
                                    <input
                                        required
                                        value={suggestion.address}
                                        onChange={(event) =>
                                            setSuggestionField(
                                                "address",
                                                event.target.value,
                                            )}
                                        className={inputClass}
                                    />
                                </Field>
                                <Field label="Description">
                                    <textarea
                                        required
                                        value={suggestion.description}
                                        onChange={(event) =>
                                            setSuggestionField(
                                                "description",
                                                event.target.value,
                                            )}
                                        className={`${inputClass} min-h-24`}
                                    />
                                </Field>
                            </>
                        )}
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setSuggestionType(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Submit Suggestion
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
