import { DialogForm } from "../../../shared/ui/organisms/DialogForm";
import { Input } from "../../../shared/ui/atoms/Input";
import { Select } from "../../../shared/ui/atoms/Select";
import { Button } from "../../../shared/ui/atoms/Button";
import type { CategoryRecord, EventRecord, VenueRecord } from "../../../entities/catalog";
import type { Dispatch, SetStateAction, SubmitEvent } from "react";
import { cardClass, inputClass } from "../../../shared/ui/styles";
import { Field } from "../../../shared/ui/molecules/Field";
import { categoryPath } from "../../../entities/catalog";

export type EventEditForm =
    & Pick<
        EventRecord,
        | "title"
        | "categoryId"
        | "start"
        | "end"
        | "venueId"
        | "advancePaymentRequired"
        | "ticketTypes"
        | "description"
    >
    & { capacity: number | string };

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
    const categoriesById = new Map(categories.map((category) => [category.id, category]));

    function setField<K extends keyof EventEditForm>(key: K, value: EventEditForm[K]) {
        setForm((previous) => ({ ...previous, [key]: value }));
    }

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
                        onChange={(event) => setField("title", event.target.value)}
                    />
                </Field>
                <Field label="Category">
                    <Select
                        required
                        value={form.categoryId}
                        onChange={(event) => setField("categoryId", Number(event.target.value))}
                    >
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {categoryPath(category, categoriesById)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Start Date and Time">
                    <Input
                        required
                        type="datetime-local"
                        value={form.start}
                        onChange={(event) => setField("start", event.target.value)}
                    />
                </Field>
                <Field label="End Date and Time">
                    <Input
                        required
                        type="datetime-local"
                        value={form.end}
                        onChange={(event) => setField("end", event.target.value)}
                    />
                </Field>
                <Field label="Venue">
                    <Select
                        required
                        value={form.venueId}
                        onChange={(event) => setField("venueId", Number(event.target.value))}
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
                            onChange={(event) => setField("description", event.target.value)}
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
