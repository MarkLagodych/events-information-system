import type { ServerPage } from "../../../shared/api/types";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import type { CategoryRecord, EventRecord, VenueRecord } from "../../../entities/catalog";
import { useState } from "react";
import type { EventEditForm } from "../../../features/manage-events";
import type { SubmitEvent } from "react";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import { EventRequestCard, OwnedEventCard } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";
import { EventEditDialog } from "../../../features/manage-events";

export function MyEventsPage(
    {
        events,
        requests = [],
        page,
        onOpen,
        onEdit,
        onDelete,
        venues,
        categories,
        currentTime,
    }: {
        events: EventRecord[];
        requests?: EventRecord[];
        page: ServerPage<EventRecord>;
        onOpen: (id: string) => void;
        onEdit: (event: EventRecord) => void;
        onDelete: (event: EventRecord) => void;
        venues: VenueRecord[];
        categories: CategoryRecord[];
        currentTime: number;
    },
) {
    const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null);
    const [editForm, setEditForm] = useState<EventEditForm>({
        title: "",
        categoryId: 0,
        start: "",
        end: "",
        venueId: 0,
        capacity: "",
        advancePaymentRequired: false,
        ticketTypes: [],
        description: "",
    });

    function openEdit(event: EventRecord) {
        if (
            event.attendees > 0 ||
            (event.status !== "Rejected" &&
                new Date(event.start).getTime() <= currentTime)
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

    function submitEdit(formEvent: SubmitEvent<HTMLFormElement>) {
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
            fees.some((fee) => !fee.name || !Number.isFinite(fee.price) || fee.price < 0)
        ) return;
        onEdit({
            ...editingEvent,
            title,
            categoryId: editForm.categoryId,
            start: new Date(editForm.start).toISOString(),
            end: new Date(editForm.end).toISOString(),
            venueId: editForm.venueId,
            capacity: editForm.capacity === "" ? null : Number(editForm.capacity),
            advancePaymentRequired: editForm.advancePaymentRequired,
            ticketTypes: fees.map((fee) => ({
                name: fee.name,
                price: fee.price === 0 ? "Free" : `${fee.price.toLocaleString("en-US")} €`,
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
            new Date(event.start).getTime() > currentTime;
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
                    <EventRequestCard
                        key={`request-${request.id}`}
                        request={request}
                        canEdit={() => canEditRejectedEvent(request)}
                        onEdit={() => openEdit(request)}
                        onDelete={() => onDelete(request)}
                    />
                ))}
                {events.map((event) => (
                    <OwnedEventCard
                        key={event.id}
                        event={event}
                        canEdit={canEditEvent(event)}
                        onOpen={() => onOpen(event.id)}
                        onEdit={() => openEdit(event)}
                        onDelete={() => onDelete(event)}
                    />
                ))}
                <PaginationControls pagination={page} />
                {page.loading && <p>Loading your events...</p>}
                {page.error && <p role="alert">{page.error}</p>}
                {!page.loading && !page.error && events.length === 0 && requests.length === 0 && (
                    <div className={`${cardClass} p-10 text-center text-slate-500`}>
                        You have not created any events yet.
                    </div>
                )}
            </div>
            {editingEvent && (
                <EventEditDialog
                    form={editForm}
                    setForm={setEditForm}
                    categories={categories}
                    venues={venues}
                    onSubmit={submitEdit}
                    onClose={() => setEditingEvent(null)}
                    onUpdateTicket={updateEditTicket}
                />
            )}
        </>
    );
}
