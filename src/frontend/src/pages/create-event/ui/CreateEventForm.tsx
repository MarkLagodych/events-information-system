import { useState } from "react";
import { Input } from "../../../shared/ui/atoms/Input";
import { Button } from "../../../shared/ui/atoms/Button";
import { Select } from "../../../shared/ui/atoms/Select";
import type { CategoryRecord, EventCreateData, VenueRecord } from "../../../entities/catalog";
import type { SuggestionDraft } from "../../../entities/suggestion";
import { cardClass, inputClass } from "../../../shared/ui/styles";
import { Field } from "../../../shared/ui/molecules/Field";
import { CategorySelector } from "../../../entities/catalog";
import { EventSuggestionDialog } from "../../../features/moderate-requests";
import { useCreateEventForm } from "../model/useCreateEventForm";
import { TicketTypesEditor } from "./TicketTypesEditor";

export interface CreateEventFormProps {
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onCreate: (data: EventCreateData) => void | Promise<void>;
    onSuggest: (suggestion: SuggestionDraft) => void;
}

export function CreateEventForm({ venues, categories, onCreate, onSuggest }: CreateEventFormProps) {
    const {
        form,
        setField,
        selectVenue,
        addTicketType,
        updateTicketType,
        removeTicketType,
        submitEvent,
    } = useCreateEventForm(
        venues,
        onCreate,
    );
    const [suggestionType, setSuggestionType] = useState<
        SuggestionDraft["kind"] | null
    >(null);
    const approvedVenues = venues.filter((venue) => venue.status === "Approved");
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    return (
        <>
            <form onSubmit={submitEvent} className={`${cardClass} p-6 sm:p-8`}>
                <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Event Title" className="md:col-span-full">
                        <Input
                            required
                            value={form.title}
                            onChange={(event) => setField("title", event.target.value)}
                            placeholder="E.g., Frontend Meetup"
                        />
                    </Field>
                    <div className="space-y-2 md:col-span-full">
                        <Field label="Category">
                            <CategorySelector
                                displayType="select"
                                onSelect={(category) => setField("category", category)}
                                categoriesById={categoriesById}
                            />
                        </Field>
                        <Button
                            type="button"
                            onClick={() => setSuggestionType("category")}
                            variant="secondary"
                        >
                            Suggest Category
                        </Button>
                    </div>
                    <Field label="Start Date and Time">
                        <Input
                            type="datetime-local"
                            required
                            value={form.start}
                            onChange={(event) => setField("start", event.target.value)}
                        />
                    </Field>
                    <Field label="End Date and Time">
                        <Input
                            type="datetime-local"
                            required
                            value={form.end}
                            onChange={(event) => setField("end", event.target.value)}
                        />
                    </Field>
                    <div className="space-y-2">
                        <Field label="Venue">
                            <Select
                                required
                                value={form.venueId ?? ""}
                                onChange={(event) => selectVenue(Number(event.target.value))}
                            >
                                <option value="">Select a venue</option>
                                {approvedVenues.map((venue) => (
                                    <option key={venue.id} value={venue.id}>
                                        {venue.name}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Button
                            type="button"
                            onClick={() => setSuggestionType("venue")}
                            variant="secondary"
                        >
                            Suggest Venue
                        </Button>
                    </div>
                    <Field label="Capacity">
                        <Input
                            type="number"
                            min="1"
                            value={form.capacity}
                            onChange={(event) => setField("capacity", event.target.value)}
                            placeholder="Leave empty for unlimited"
                        />
                    </Field>
                    <label className="flex items-center gap-3 md:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.advancePaymentRequired}
                            onChange={(event) =>
                                setField("advancePaymentRequired", event.target.checked)}
                        />
                        <span className="text-sm font-bold text-slate-700">
                            Require advance payment
                        </span>
                    </label>
                    <TicketTypesEditor
                        ticketTypes={form.ticketTypes}
                        onAdd={addTicketType}
                        onUpdate={updateTicketType}
                        onRemove={removeTicketType}
                    />
                    <div className="md:col-span-2">
                        <Field label="Description">
                            <textarea
                                value={form.description}
                                onChange={(event) => setField("description", event.target.value)}
                                className={`${inputClass} min-h-32`}
                                placeholder="Describe the program and important details..."
                            />
                        </Field>
                    </div>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                    <Button variant="primary">
                        Save and Submit for Approval
                    </Button>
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
