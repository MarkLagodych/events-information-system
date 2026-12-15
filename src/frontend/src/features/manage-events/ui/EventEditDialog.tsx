import { DialogForm } from "../../../shared/ui/organisms/DialogForm.tsx";
import { Input } from "../../../shared/ui/atoms/Input.tsx";
import { Select } from "../../../shared/ui/atoms/Select.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { TicketType, CategoryRecord, VenueRecord } from "../../../entities/catalog/index.ts";
import type { Dispatch, SetStateAction, SubmitEvent } from "react";
import { cardClass, inputClass } from "../../../shared/ui/styles.ts";
import { Field } from "../../../shared/ui/molecules/Field.tsx";
import { categoryPath } from "../../../entities/catalog/index.ts";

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
        <DialogForm
            aria-labelledby="edit-event-title"
            onSubmit={onSubmit}
            className={`${cardClass} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl`}
        >
            <h2 id="edit-event-title" className="text-xl font-black">
                Edit Event
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
                <Field label="Event Title">
                    <Input
                        required
                        value={form.title}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                title: event.target.value,
                            }))}
                    />
                </Field>
                <Field label="Category">
                    <Select
                        required
                        value={form.categoryId}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                categoryId: Number(event.target.value),
                            }))}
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
                    </Select>
                </Field>
                <Field label="Start Date and Time">
                    <Input
                        required
                        type="datetime-local"
                        value={form.start}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                start: event.target.value,
                            }))}
                    />
                </Field>
                <Field label="End Date and Time">
                    <Input
                        required
                        type="datetime-local"
                        value={form.end}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                end: event.target.value,
                            }))}
                    />
                </Field>
                <Field label="Venue">
                    <Select
                        required
                        value={form.venueId}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                venueId: Number(event.target.value),
                            }))}
                    >
                        {venues.filter((venue) => venue.status === "Approved").map((
                            venue,
                        ) => (
                            <option key={venue.id} value={venue.id}>
                                {venue.name}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Capacity">
                    <Input
                        type="number"
                        min="1"
                        value={form.capacity}
                        onChange={(event) =>
                            setForm((prev) => ({
                                ...prev,
                                capacity: event.target.value,
                            }))}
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
                            <Input
                                required
                                value={ticket.name}
                                onChange={(event) =>
                                    onUpdateTicket(index, "name", event.target.value)}
                                aria-label={`Ticket ${index + 1} name`}
                            />
                            <div className="flex items-center gap-2">
                                <Input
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
                                />
                                <span className="font-bold">€</span>
                            </div>
                            <Button
                                type="button"
                                onClick={() =>
                                    setForm((prev) => ({
                                        ...prev,
                                        ticketTypes: prev.ticketTypes.filter(
                                            (_, i) => i !== index,
                                        ),
                                    }))}
                                variant="secondary"
                            >
                                Remove
                            </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({
                                ...prev,
                                ticketTypes: [...prev.ticketTypes, {
                                    name: "",
                                    price: "0",
                                }],
                            }))}
                        variant="secondary"
                    >
                        + Add Ticket Type
                    </Button>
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
                <Button
                    type="button"
                    onClick={onClose}
                    variant="secondary"
                >
                    Cancel
                </Button>
                <Button type="submit" variant="primary">
                    Save Changes
                </Button>
            </div>
        </DialogForm>
    );
}
