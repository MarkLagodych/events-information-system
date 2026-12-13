import { useState } from "react";
import type { FormEvent } from "react";
import { formatEventDate } from "../services/eventMapper.ts";
import { categoryPath } from "../services/category.ts";
import type {
    CategoryRecord,
    EventRecord,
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

export function CalendarPage(
    { events, onOpen }: { events: EventRecord[]; onOpen: (id: string) => void },
) {
    return (
        <>
            <SectionHeading
                eyebrow="Personal Overview"
                title="My Calendar"
                text="Events you are registered for."
                action={null}
            />
            <div className="grid gap-4">
                {events.map((event) => (
                    <button
                        key={event.id}
                        onClick={() => onOpen(event.id)}
                        className={`${cardClass} flex items-center gap-4 p-5 text-left transition hover:border-emerald-300 hover:shadow-md`}
                    >
                        <div className="min-w-0 flex-1">
                            <h3 className="font-black">{event.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                {formatEventDate(event.start)} · {event.venue}
                            </p>
                        </div>
                        <span className="hidden font-bold text-emerald-600 sm:inline">
                            Details →
                        </span>
                    </button>
                ))}
                {events.length === 0 && (
                    <div
                        className={`${cardClass} p-10 text-center text-slate-500`}
                    >
                        There are no events in your calendar yet.
                    </div>
                )}
            </div>
        </>
    );
}

export function MyEventsPage(
    {
        events,
        requests = [],
        onOpen,
        onEdit,
        onDelete,
        venues,
        categories,
    }: {
        events: EventRecord[];
        requests?: EventRecord[];
        onOpen: (id: string) => void;
        onEdit: (event: EventRecord) => void;
        onDelete: (event: EventRecord) => void;
        venues: VenueRecord[];
        categories: CategoryRecord[];
    },
) {
    const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null);
    const [editForm, setEditForm] = useState({
        title: "",
        categoryId: 0,
        start: "",
        end: "",
        venueId: 0,
        capacity: "" as number | string,
        advancePaymentRequired: false,
        ticketTypes: [] as TicketType[],
        description: "",
    });

    function openEdit(event: EventRecord) {
        if (
            event.attendees > 0 ||
            (event.status !== "Rejected" &&
                new Date(event.start).getTime() <= Date.now())
        ) {
            return;
        }

        setEditingEvent(event);
        setEditForm({
            title: event.title,
            categoryId: event.categoryId,
            start: event.start.slice(0, 16),
            end: event.end.slice(0, 16),
            venueId: event.venueId,
            capacity: event.capacity ?? "",
            advancePaymentRequired: event.advancePaymentRequired,
            ticketTypes: event.ticketTypes.map((ticket) => ({ ...ticket })),
            description: event.description,
        });
    }

    function updateEditTicket(
        index: number,
        key: "name" | "price",
        value: string,
    ) {
        setEditForm((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.map((ticket, ticketIndex) =>
                ticketIndex === index ? { ...ticket, [key]: value } : ticket
            ),
        }));
    }

    function submitEdit(formEvent: FormEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        if (!editingEvent) return;
        const title = editForm.title.trim();
        if (!title) return;
        const fees = editForm.ticketTypes.map((ticket) => {
            const normalizedPrice = ticket.price
                .replace(/,/g, ".")
                .replace(/€|\bEUR\b/gi, "")
                .trim();
            return { name: ticket.name.trim(), price: Number(normalizedPrice) };
        });
        if (
            fees.some((fee) =>
                !fee.name || !Number.isFinite(fee.price) || fee.price < 0
            )
        ) return;
        onEdit({
            ...editingEvent,
            title,
            categoryId: editForm.categoryId,
            start: new Date(editForm.start).toISOString(),
            end: new Date(editForm.end).toISOString(),
            venueId: editForm.venueId,
            capacity: editForm.capacity === ""
                ? null
                : Number(editForm.capacity),
            advancePaymentRequired: editForm.advancePaymentRequired,
            ticketTypes: fees.map((fee) => ({
                name: fee.name,
                price: fee.price === 0
                    ? "Free"
                    : `${fee.price.toLocaleString("en-US")} €`,
            })),
            description: editForm.description,
        });
        setEditingEvent(null);
    }

    function canEditRejectedEvent(event: EventRecord): boolean {
        return event.attendees === 0;
    }

    function canEditEvent(event: EventRecord): boolean {
        return event.attendees === 0 &&
            new Date(event.start).getTime() > Date.now();
    }

    return (
        <>
            <SectionHeading
                eyebrow="Event Manager"
                title="My Events"
                text="Track the approval status and attendance of events you created."
                action={null}
            />
            <div className="grid gap-4">
                {requests.map((request) => (
                    <article
                        key={`request-${request.id}`}
                        className={`rounded-2xl border p-5 shadow-sm ${
                            request.status === "Approved"
                                ? "border-emerald-300 bg-emerald-50"
                                : request.status === "Rejected"
                                ? "border-rose-300 bg-rose-50"
                                : "border-amber-300 bg-amber-50"
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="min-w-0 flex-1 font-black">
                                {request.title}
                            </h2>
                            <span
                                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                    request.status === "Approved"
                                        ? "bg-emerald-100 text-emerald-700"
                                        : request.status === "Rejected"
                                        ? "bg-rose-100 text-rose-700"
                                        : "bg-amber-100 text-amber-700"
                                }`}
                            >
                                {request.status}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            {formatEventDate(request.start)}
                        </p>
                        {request.status === "Rejected" && (
                            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm">
                                <p className="font-bold text-rose-700">
                                    Rejected
                                </p>
                                <p className="mt-1 text-rose-700">
                                    {request.rejectionReason?.trim() ||
                                        "The moderator did not provide a rejection reason."}
                                </p>
                            </div>
                        )}
                        {request.status === "Rejected" && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {canEditRejectedEvent(request) && (
                                    <button
                                        type="button"
                                        onClick={() => openEdit(request)}
                                        className={buttonSecondary}
                                    >
                                        Edit
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => onDelete(request)}
                                    className={buttonSecondary}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </article>
                ))}
                {events.map((event) => (
                    <article
                        key={event.id}
                        className={`${cardClass} flex flex-wrap items-center gap-4 p-5`}
                    >
                        <div className="min-w-0 flex-1">
                            <h2 className="font-black">{event.title}</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {event.id} · {formatEventDate(event.start)} ·
                                {" "}
                                {event.attendees} attendees
                            </p>
                        </div>
                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                event.status === "Approved"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}
                        >
                            {event.status}
                        </span>
                        <button
                            onClick={() => onOpen(event.id)}
                            className={buttonSecondary}
                        >
                            View Event
                        </button>
                        {canEditEvent(event) && (
                            <button
                                type="button"
                                onClick={() => openEdit(event)}
                                className={buttonSecondary}
                            >
                                Edit
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => onDelete(event)}
                            className={buttonSecondary}
                        >
                            Delete
                        </button>
                    </article>
                ))}
                {events.length === 0 && (
                    <div
                        className={`${cardClass} p-10 text-center text-slate-500`}
                    >
                        You have not created any events yet.
                    </div>
                )}
            </div>
            {editingEvent && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-event-title"
                        onSubmit={submitEdit}
                        className={`${cardClass} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl`}
                    >
                        <h2
                            id="edit-event-title"
                            className="text-xl font-black"
                        >
                            Edit Event
                        </h2>
                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <Field label="Event Title">
                                <input
                                    required
                                    value={editForm.title}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            title: event.target.value,
                                        }))}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Category">
                                <select
                                    required
                                    value={editForm.categoryId}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            categoryId: Number(
                                                event.target.value,
                                            ),
                                        }))}
                                    className={inputClass}
                                >
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {categoryPath(
                                                category,
                                                new Map(
                                                    categories.map((
                                                        item,
                                                    ) => [item.id, item]),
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
                                    value={editForm.start}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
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
                                    value={editForm.end}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            end: event.target.value,
                                        }))}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Venue">
                                <select
                                    required
                                    value={editForm.venueId}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            venueId: Number(event.target.value),
                                        }))}
                                    className={inputClass}
                                >
                                    {venues.filter((venue) =>
                                        venue.status === "Approved"
                                    ).map((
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
                                    value={editForm.capacity}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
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
                                    checked={editForm.advancePaymentRequired}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            advancePaymentRequired:
                                                event.target.checked,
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
                                {editForm.ticketTypes.map((ticket, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
                                    >
                                        <input
                                            required
                                            value={ticket.name}
                                            onChange={(event) =>
                                                updateEditTicket(
                                                    index,
                                                    "name",
                                                    event.target.value,
                                                )}
                                            className={inputClass}
                                            aria-label={`Ticket ${
                                                index + 1
                                            } name`}
                                        />
                                        <div className="flex items-center gap-2">
                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={ticket.price === "Free"
                                                    ? "0"
                                                    : ticket.price.replace(
                                                        /[^0-9.,]/g,
                                                        "",
                                                    )}
                                                onChange={(event) =>
                                                    updateEditTicket(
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
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    ticketTypes: prev
                                                        .ticketTypes.filter((
                                                            _,
                                                            i,
                                                        ) => i !== index),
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
                                        setEditForm((prev) => ({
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
                                        value={editForm.description}
                                        onChange={(event) =>
                                            setEditForm((prev) => ({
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
                                onClick={() => setEditingEvent(null)}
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
            )}
        </>
    );
}
