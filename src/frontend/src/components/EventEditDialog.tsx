import { Dispatch, SetStateAction, SubmitEvent } from "react";
import { categoryPath } from "../services/category.ts";
import { CategoryRecord, TicketType, VenueRecord } from "../types.ts";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./utils.tsx";

export type EventEditForm = {
    title: string;
    categoryId: number;
    start: string;
    end: string;
    venueId: number;
    capacity: number | string;
    advancePaymentRequired: boolean;
    ticketTypes: TicketType[];
    description: string;
};

export function EventEditDialog(
    { form, setForm, categories, venues, onSubmit, onClose, onUpdateTicket }: {
        form: EventEditForm;
        setForm: Dispatch<SetStateAction<EventEditForm>>;
        categories: CategoryRecord[];
        venues: VenueRecord[];
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
        onUpdateTicket: (index: number, key: "name" | "price", value: string) => void;
    },
) {
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-event-title"
                onSubmit={onSubmit}
                className={`${cardClass} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl`}
            >
                <h2 id="edit-event-title" className="text-xl font-black">
                    Edit Event
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <Field label="Event Title">
                        <input
                            required
                            value={form.title}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    title: event.target.value,
                                }))}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Category">
                        <select
                            required
                            value={form.categoryId}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    categoryId: Number(event.target.value),
                                }))}
                            className={inputClass}
                        >
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {categoryPath(
                                        category,
                                        new Map(
                                            categories.map((item) => [item.id, item]),
                                        ),
                                    )}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Start Date and Time">
                        <input
                            required
                            type="datetime-local"
                            value={form.start}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    start: event.target.value,
                                }))}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="End Date and Time">
                        <input
                            required
                            type="datetime-local"
                            value={form.end}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    end: event.target.value,
                                }))}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Venue">
                        <select
                            required
                            value={form.venueId}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    venueId: Number(event.target.value),
                                }))}
                            className={inputClass}
                        >
                            {venues.filter((venue) => venue.status === "Approved").map((
                                venue,
                            ) => (
                                <option key={venue.id} value={venue.id}>
                                    {venue.name}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Capacity">
                        <input
                            type="number"
                            min="1"
                            value={form.capacity}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    capacity: event.target.value,
                                }))}
                            className={inputClass}
                            placeholder="Leave empty for unlimited"
                        />
                    </Field>
                    <label className="flex items-center gap-3 md:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.advancePaymentRequired}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    advancePaymentRequired: event.target.checked,
                                }))}
                        />
                        <span className="text-sm font-bold text-slate-700">
                            Require advance payment
                        </span>
                    </label>
                    <div className="space-y-3 md:col-span-2">
                        <span className="text-sm font-bold text-slate-700">
                            Ticket Categories and Prices
                        </span>
                        {form.ticketTypes.map((ticket, index) => (
                            <div
                                key={index}
                                className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
                            >
                                <input
                                    required
                                    value={ticket.name}
                                    onChange={(event) =>
                                        onUpdateTicket(index, "name", event.target.value)}
                                    className={inputClass}
                                    aria-label={`Ticket ${index + 1} name`}
                                />
                                <div className="flex items-center gap-2">
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={ticket.price === "Free"
                                            ? "0"
                                            : ticket.price.replace(/[^0-9.,]/g, "")}
                                        onChange={(event) =>
                                            onUpdateTicket(
                                                index,
                                                "price",
                                                event.target.value,
                                            )}
                                        className={inputClass}
                                    />
                                    <span className="font-bold">€</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            ticketTypes: prev.ticketTypes.filter(
                                                (_, i) => i !== index,
                                            ),
                                        }))}
                                    className={buttonSecondary}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() =>
                                setForm((prev) => ({
                                    ...prev,
                                    ticketTypes: [...prev.ticketTypes, {
                                        name: "",
                                        price: "0",
                                    }],
                                }))}
                            className={buttonSecondary}
                        >
                            + Add Ticket Type
                        </button>
                    </div>
                    <div className="md:col-span-2">
                        <Field label="Description">
                            <textarea
                                value={form.description}
                                onChange={(event) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))}
                                className={`${inputClass} min-h-28`}
                            />
                        </Field>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className={buttonSecondary}
                    >
                        Cancel
                    </button>
                    <button type="submit" className={buttonPrimary}>
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
}
