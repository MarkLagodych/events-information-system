import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { formatEventDate } from "../services/eventMapper.ts";
import { categoryPath } from "../services/category.ts";
import type {
    CategoryRecord,
    EventCreateData,
    EventRecord,
    PendingSuggestion,
    SuggestionDraft,
    TicketType,
    VenueRecord,
} from "../types.ts";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./ui.tsx";

export function NavButton(
    { active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode },
) {
    return (
        <button
            onClick={onClick}
            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
        >
            {children}
        </button>
    );
}

export function MobileNav({ onClick, children }: { onClick: () => void; children: ReactNode }) {
    return (
        <button
            onClick={onClick}
            className="rounded-xl bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700"
        >
            {children}
        </button>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    text,
    action,
}: {
    eyebrow: string;
    title: string;
    text: string;
    action: ReactNode;
}) {
    return (
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                {eyebrow && (
                    <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-600">
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                    {title}
                </h1>
                {text && <p className="mt-2 max-w-3xl text-slate-600">{text}</p>}
            </div>
            {action}
        </div>
    );
}

export function EventsPage(
    {
        events,
        categories,
        loading,
        error,
        query,
        setQuery,
        category,
        setCategory,
        onOpen,
        onRegister,
        registeredIds,
        pendingPaymentIds,
        currentTime,
    }: {
        events: EventRecord[];
        categories: CategoryRecord[];
        loading: boolean;
        error: string;
        query: string;
        setQuery: (query: string) => void;
        category: CategoryRecord | null;
        setCategory: (category: CategoryRecord | null) => void;
        onOpen: (id: string) => void;
        onRegister: (event: EventRecord) => void;
        registeredIds: string[];
        pendingPaymentIds: string[];
        currentTime: number;
    },
) {
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const upcomingEvents = events.filter(
        (event) => new Date(event.start).getTime() > currentTime,
    );
    return (
        <>
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-violet-600 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
                <div className="max-w-3xl">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">
                        Discover. Organize. Connect.
                    </span>
                    <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
                        Events, all in one place
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-emerald-100">
                        Search by event, venue, or category, then add events to your personal
                        calendar.
                    </p>
                </div>
            </section>

            <section className={`relative -mt-5 mx-3 p-4 sm:mx-8 sm:p-5 ${cardClass}`}>
                <div className="grid gap-3 md:grid-cols-[1fr_220px]">
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className={inputClass}
                        placeholder="Search events, seminars, venues..."
                    />
                    <select
                        value={category?.id ?? ""}
                        onChange={(event) =>
                            setCategory(
                                categories.find((item) => item.id === Number(event.target.value)) ?? null,
                            )}
                        className={inputClass}
                    >
                        <option value="">All categories</option>
                        {categories.map((item) => (
                            <option key={item.id} value={item.id}>
                                {categoryPath(item, categoriesById)}
                            </option>
                        ))}
                    </select>
                </div>
            </section>

            <div className="mt-10 flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">Upcoming Events</h2>
                    <p className="mt-1 text-sm text-slate-500">{upcomingEvents.length} events found</p>
                </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {upcomingEvents.map((event) => (
                    <article
                        key={event.id}
                        className={`${cardClass} flex overflow-hidden flex-col transition hover:-translate-y-1 hover:shadow-lg`}
                    >
                        <div className="flex flex-1 flex-col p-5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                    {event.category}
                                </span>
                                {event.rating && (
                                    <span className="text-sm font-bold text-amber-600">
                                        ★ {event.rating}
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={() => onOpen(event.id)}
                                className="mt-4 text-left text-xl font-black leading-tight hover:text-emerald-700"
                            >
                                {event.title}
                            </button>
                            <div className="mt-4 space-y-2 text-sm text-slate-600">
                                <p>📅 {formatEventDate(event.start)}</p>
                                <p>📍 {event.venue}, {event.address}</p>
                                <p>
                                    👥 {event.capacity
                                        ? `${event.attendees} / ${event.capacity}`
                                        : `${event.attendees} · unlimited capacity`}
                                </p>
                            </div>
                            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                                <strong className="text-sm text-slate-900">{event.price}</strong>
                                <button
                                    disabled={new Date(event.start).getTime() <= currentTime ||
                                        pendingPaymentIds.includes(event.id) ||
                                        (!registeredIds.includes(event.id) &&
                                        event.capacity != null &&
                                        event.attendees >= event.capacity)}
                                    onClick={() => onRegister(event)}
                                    className={buttonPrimary}
                                >
                                    {registeredIds.includes(event.id)
                                        ? "Unregister"
                                        : pendingPaymentIds.includes(event.id)
                                        ? "Payment pending"
                                        : new Date(event.start).getTime() <= currentTime
                                        ? "Registration closed"
                                        : event.capacity != null &&
                                                event.attendees >= event.capacity
                                        ? "Sold Out"
                                        : "Register"}
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {upcomingEvents.length === 0 && (
                <div className={`mt-6 p-10 text-center ${cardClass}`}>
                    <p className="text-lg font-bold">
                        {loading
                            ? "Loading events..."
                            : error
                            ? "Events could not be loaded."
                            : "No events are available yet."}
                    </p>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>
            )}
        </>
    );
}

export function EventDetail(
    {
        event,
        registered,
        paymentPending,
        onBack,
        onRegister,
        canModerate,
        currentUserId,
        onSubmitReview,
        onRemoveReview,
        onEditComment,
        onEditReview,
        currentTime,
    }: {
        event: EventRecord;
        registered: boolean;
        paymentPending: boolean;
        onBack: () => void;
        onRegister: () => void;
        canModerate: boolean;
        currentUserId?: string;
        onSubmitReview: (rating: number, comment: string) => void;
        onRemoveReview: (reviewId: string) => void;
        onEditComment: (commentId: number, body: string) => void;
        onEditReview: (reviewId: number, rating: number) => void;
        currentTime: number;
    },
) {
    const [reviewRating, setReviewRating] = useState("5");
    const [reviewComment, setReviewComment] = useState("");
    const eventEnded = currentTime > 0 && new Date(event.end).getTime() < currentTime;
    const eventFull = event.capacity != null && event.attendees >= event.capacity;
    const fill = event.capacity != null && event.capacity > 0
        ? Math.min(100, Math.round(event.attendees / event.capacity * 100))
        : 0;
    return (
        <div>
            <button
                onClick={onBack}
                className="mb-5 font-semibold text-emerald-700 hover:underline"
            >
                ⬅️ Back to events
            </button>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.category}
                            </span>
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.status}
                            </span>
                        </div>
                        <h1 className="mt-4 text-3xl font-black sm:text-4xl">{event.title}</h1>
                        <p className="mt-5 leading-7 text-slate-600">{event.description}</p>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            <Info title="Event ID" value={event.id} />
                            <Info title="Start" value={formatEventDate(event.start)} />
                            <Info title="End" value={formatEventDate(event.end)} />
                            <Info title="Venue" value={event.venue} />
                            <Info title="Address" value={event.address} />
                            <Info title="Organizer" value={event.organizer} />
                            <Info title="Price" value={event.price} />
                        </div>
                    </div>
                </section>

                <aside className="space-y-5">
                    <div className={`${cardClass} p-6`}>
                        <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                            Capacity
                        </p>
                        <p className="mt-2 text-3xl font-black">
                            {event.capacity == null
                                ? "Unlimited"
                                : `${event.attendees} / ${event.capacity}`}
                        </p>
                        {event.capacity != null && (
                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-600"
                                    style={{ width: `${fill}%` }}
                                />
                            </div>
                        )}
                        <p className="mt-2 text-sm text-slate-500">
                            {event.capacity == null
                                ? `${event.attendees} registered · Unlimited capacity`
                                : `${Math.max(0, event.capacity - event.attendees)} spots available`}
                        </p>
                    </div>
                    <div className={`${cardClass} space-y-3 p-6`}>
                        <button
                            onClick={onRegister}
                            disabled={
                                paymentPending ||
                                new Date(event.start).getTime() <= currentTime ||
                                (!registered && eventFull)
                            }
                            className={`${buttonPrimary} w-full`}
                        >
                            {registered
                                ? "Unregister"
                                : paymentPending
                                ? "Payment pending"
                                : new Date(event.start).getTime() <= currentTime
                                ? "Registration closed"
                                : eventFull
                                ? "Sold Out"
                                : "Register for event"}
                        </button>
                    </div>
                    <div className={`${cardClass} p-6`}>
                        <h3 className="font-black">Comments and Ratings</h3>
                        {registered && eventEnded && (
                            <form
                                onSubmit={(formEvent) => {
                                    formEvent.preventDefault();
                                    if (!reviewComment.trim()) return;
                                    onSubmitReview(Number(reviewRating), reviewComment.trim());
                                    setReviewComment("");
                                }}
                                className="mt-4 space-y-3"
                            >
                                <Field label="Your rating">
                                    <select
                                        value={reviewRating}
                                        onChange={(formEvent) =>
                                            setReviewRating(formEvent.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="5">5 stars</option>
                                        <option value="4">4 stars</option>
                                        <option value="3">3 stars</option>
                                        <option value="2">2 stars</option>
                                        <option value="1">1 star</option>
                                    </select>
                                </Field>
                                <Field label="Comment">
                                    <textarea
                                        required
                                        value={reviewComment}
                                        onChange={(formEvent) =>
                                            setReviewComment(formEvent.target.value)}
                                        className={`${inputClass} min-h-24`}
                                    />
                                </Field>
                                <button className={buttonPrimary}>Post Review</button>
                            </form>
                        )}
                        {!eventEnded && (
                            <p className="mt-2 text-sm text-slate-500">
                                Reviews open after the event ends.
                            </p>
                        )}
                        {eventEnded && !registered && (
                            <p className="mt-2 text-sm text-slate-500">
                                Only registered attendees can leave a review.
                            </p>
                        )}
                        <div className="mt-4 space-y-3">
                            {event.reviews.map((review) => (
                                <article key={review.id} className="rounded-xl bg-slate-50 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <strong>{review.author}</strong>
                                        {review.rating != null && (
                                            <span className="text-sm font-bold text-amber-600">
                                                ★ {review.rating}/5
                                            </span>
                                        )}
                                    </div>
                                    {review.comment && (
                                        <p className="mt-2 text-sm text-slate-700">
                                            {review.comment}
                                        </p>
                                    )}
                                    {review.authorId === currentUserId && review.reviewId != null && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const value = window.prompt(
                                                    "Edit rating (1-5)",
                                                    String(review.rating ?? 5),
                                                );
                                                const rating = Number(value);
                                                if (value != null && rating >= 1 && rating <= 5) {
                                                    onEditReview(review.reviewId!, rating);
                                                }
                                            }}
                                            className={`${buttonSecondary} mt-3`}
                                        >
                                            Edit Rating
                                        </button>
                                    )}
                                    {(canModerate || review.authorId === currentUserId) &&
                                        review.commentId != null && (
                                        <div className="mt-3 flex gap-2">
                                            {review.authorId === currentUserId && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const body = window.prompt(
                                                            "Edit comment",
                                                            review.comment,
                                                        );
                                                        if (body != null && body.trim()) {
                                                            onEditComment(review.commentId!, body.trim());
                                                        }
                                                    }}
                                                    className={buttonSecondary}
                                                >
                                                    Edit Comment
                                                </button>
                                            )}
                                            <button
                                                onClick={() => onRemoveReview(review.id)}
                                                className={buttonSecondary}
                                            >
                                                Remove Comment
                                            </button>
                                        </div>
                                    )}
                                </article>
                            ))}
                            {event.reviews.length === 0 && (
                                <p className="mt-3 text-sm text-slate-500">No reviews yet.</p>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export function Info({ title, value }: { title: string; value: string | number }) {
    return (
        <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{title}</p>
            <p className="mt-1 font-semibold text-slate-800">{value}</p>
        </div>
    );
}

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
                    <div className={`${cardClass} p-10 text-center text-slate-500`}>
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

    function updateEditTicket(index: number, key: "name" | "price", value: string) {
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
        if (fees.some((fee) => !fee.name || !Number.isFinite(fee.price) || fee.price < 0)) return;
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
                price: fee.price === 0
                    ? "Free"
                    : `${fee.price.toLocaleString("en-US")} €`,
            })),
            description: editForm.description,
        });
        setEditingEvent(null);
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
                            <h2 className="min-w-0 flex-1 font-black">{request.title}</h2>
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
                                <p className="font-bold text-rose-700">Rejected</p>
                                <p className="mt-1 text-rose-700">
                                    {request.rejectionReason?.trim() ||
                                        "The moderator did not provide a rejection reason."}
                                </p>
                            </div>
                        )}
                        {request.status === "Rejected" && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => openEdit(request)}
                                    className={buttonSecondary}
                                >
                                    Edit
                                </button>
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
                                {event.id} · {formatEventDate(event.start)} · {event.attendees}{" "}
                                attendees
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
                        <button onClick={() => onOpen(event.id)} className={buttonSecondary}>
                            View Event
                        </button>
                        <button
                            type="button"
                            onClick={() => openEdit(event)}
                            className={buttonSecondary}
                        >
                            Edit
                        </button>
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
                    <div className={`${cardClass} p-10 text-center text-slate-500`}>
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
                        <h2 id="edit-event-title" className="text-xl font-black">
                            Edit Event
                        </h2>
                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <Field label="Event Title">
                                <input
                                    required
                                    value={editForm.title}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({ ...prev, title: event.target.value }))
                                    }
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
                                            categoryId: Number(event.target.value),
                                        }))
                                    }
                                    className={inputClass}
                                >
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {categoryPath(category, new Map(categories.map((item) => [item.id, item])))}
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
                                        setEditForm((prev) => ({ ...prev, start: event.target.value }))
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="End Date and Time">
                                <input
                                    required
                                    type="datetime-local"
                                    value={editForm.end}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({ ...prev, end: event.target.value }))
                                    }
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
                                        }))
                                    }
                                    className={inputClass}
                                >
                                    {venues.filter((venue) => venue.status === "Approved").map((venue) => (
                                        <option key={venue.id} value={venue.id}>{venue.name}</option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Capacity">
                                <input
                                    type="number"
                                    min="1"
                                    value={editForm.capacity}
                                    onChange={(event) =>
                                        setEditForm((prev) => ({ ...prev, capacity: event.target.value }))
                                    }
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
                                            advancePaymentRequired: event.target.checked,
                                        }))
                                    }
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
                                    <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                                        <input
                                            required
                                            value={ticket.name}
                                            onChange={(event) =>
                                                updateEditTicket(index, "name", event.target.value)
                                            }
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
                                                    updateEditTicket(index, "price", event.target.value)
                                                }
                                                className={inputClass}
                                            />
                                            <span className="font-bold">€</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    ticketTypes: prev.ticketTypes.filter((_, i) => i !== index),
                                                }))
                                            }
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
                                            ticketTypes: [...prev.ticketTypes, { name: "", price: "0" }],
                                        }))
                                    }
                                    className={buttonSecondary}
                                >
                                    + Add Ticket Type
                                </button>
                            </div>
                            <div className="md:col-span-2">
                                <Field label="Description">
                                    <textarea
                                        required
                                        value={editForm.description}
                                        onChange={(event) =>
                                            setEditForm((prev) => ({
                                                ...prev,
                                                description: event.target.value,
                                            }))
                                        }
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
    const [suggestionType, setSuggestionType] = useState<SuggestionDraft["kind"] | null>(null);
    const [suggestSubcategory, setSuggestSubcategory] = useState(false);
    const [suggestion, setSuggestion] = useState({
        name: "",
        address: "",
        description: "",
        parent: "",
        parentId: null as number | null,
    });

    const set = <K extends keyof EventFormState>(key: K, value: EventFormState[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const updateTicketType = (index: number, key: "name" | "price", value: string) =>
        setForm((prev) => ({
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
    const approvedVenues = venues.filter((venue) => venue.status === "Approved");

    function openSuggestion(type: SuggestionDraft["kind"]) {
        setSuggestionType(type);
        setSuggestSubcategory(type === "subcategory");
        setSuggestion({
            name: "",
            address: "",
            description: "",
            parent: categories[0] ? categoryPath(categories[0], categoriesById) : "",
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
                        capacity: form.capacity === "" ? null : Number(form.capacity),
                        price: form.ticketTypes.map((ticket) => `${ticket.name}: ${ticket.price}`)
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
                                        (item) => item.id === Number(e.target.value),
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
                                    <option key={venue.id} value={venue.id}>{venue.name}</option>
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
                                set("advancePaymentRequired", event.target.checked)}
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
                                        ticketTypes: [...prev.ticketTypes, { name: "", price: "" }],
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
                                        aria-label={`Ticket type ${index + 1} name`}
                                        value={ticket.name}
                                        onChange={(event) =>
                                            updateTicketType(index, "name", event.target.value)}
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
                                            onChange={(event) =>
                                                updateTicketType(index, "price", event.target.value)}
                                            className={inputClass}
                                            placeholder="250"
                                        />
                                        <span className="shrink-0 font-bold text-slate-700">€</span>
                                    </div>
                                </Field>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            ticketTypes: prev.ticketTypes.filter((_, ticketIndex) =>
                                                ticketIndex !== index
                                            ),
                                        }))}
                                    className={`${buttonSecondary} sm:col-span-2`}
                                    aria-label={`Remove ticket type ${index + 1}`}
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
                                onChange={(e) => set("description", e.target.value)}
                                className={`${inputClass} min-h-32`}
                                placeholder="Describe the program and important details..."
                            />
                        </Field>
                    </div>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                    <button className={buttonPrimary}>Save and Submit for Approval</button>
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
                            <h2 id="suggestion-title" className="text-xl font-black">
                                {suggestionType === "venue"
                                    ? "Suggest a Venue"
                                    : suggestionType === "category"
                                    ? suggestSubcategory
                                        ? "Suggest a Subcategory"
                                        : "Suggest a Category"
                                    : "Suggest a Subcategory"}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your suggestion will be sent to moderators for review.
                            </p>
                        </div>
                        {suggestionType === "category" && (
                            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={suggestSubcategory}
                                    onChange={(event) =>
                                        setSuggestSubcategory(event.target.checked)}
                                />
                                Add this as a subcategory
                            </label>
                        )}
                        {(suggestionType === "subcategory" ||
                            (suggestionType === "category" && suggestSubcategory)) && (
                            <Field label="Parent Category">
                                <select
                                    required
                                    value={suggestion.parentId ?? ""}
                                    onChange={(event) => {
                                        const parent = categories.find(
                                            (item) => item.id === Number(event.target.value),
                                        );
                                        setSuggestion((prev) => ({
                                            ...prev,
                                            parent: parent
                                                ? categoryPath(parent, categoriesById)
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
                                onChange={(event) => setSuggestionField("name", event.target.value)}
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
                                            setSuggestionField("address", event.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                                <Field label="Description">
                                    <textarea
                                        required
                                        value={suggestion.description}
                                        onChange={(event) =>
                                            setSuggestionField("description", event.target.value)}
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
                            <button className={buttonPrimary}>Submit Suggestion</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

export function SuggestPage({
    categories,
    requests,
    loading,
    error,
    onSubmit,
}: {
    categories: CategoryRecord[];
    requests: PendingSuggestion[];
    loading: boolean;
    error: string;
    onSubmit: (suggestion: SuggestionDraft) => void;
}) {
    const [kind, setKind] = useState<"venue" | "category">("venue");
    const [subcategory, setSubcategory] = useState(false);
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [description, setDescription] = useState("");
    const [parent, setParent] = useState<CategoryRecord | null>(categories[0] ?? null);
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    useEffect(() => {
        if (!parent && categories.length) setParent(categories[0]);
    }, [categories, parent]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const normalizedName = name.trim();
        if (!normalizedName) return;
        onSubmit(
            kind === "venue"
                ? {
                    kind,
                    name: normalizedName,
                    address: address.trim(),
                    description: description.trim(),
                }
                : {
                    kind: subcategory ? "subcategory" : "category",
                    name: normalizedName,
                    ...(subcategory
                        ? {
                            parent: parent ? categoryPath(parent, categoriesById) : "",
                            parentId: parent?.id,
                        }
                        : {}),
                },
        );
        setName("");
        setAddress("");
        setDescription("");
    }

    return (
        <>
            <SectionHeading
                eyebrow="Suggestions"
                title="Suggest a Venue or Category"
                text="Send a venue, category, or subcategory to moderators for approval."
                action={null}
            />
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <form onSubmit={submit} className={`${cardClass} space-y-5 p-6`}>
                    <Field label="What would you like to suggest?">
                        <select
                            value={kind}
                            onChange={(event) =>
                                setKind(event.target.value as "venue" | "category")}
                            className={inputClass}
                        >
                            <option value="venue">Venue</option>
                            <option value="category">Category</option>
                        </select>
                    </Field>
                    {kind === "category" && (
                        <>
                            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={subcategory}
                                    onChange={(event) => setSubcategory(event.target.checked)}
                                />
                                Add a subcategory under an existing category
                            </label>
                            {subcategory && (
                                <Field label="Parent Category">
                                    <select
                                        required
                                        value={parent?.id ?? ""}
                                        onChange={(event) => setParent(
                                            categories.find(
                                                (item) => item.id === Number(event.target.value),
                                            ) ?? null,
                                        )}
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
                        </>
                    )}
                    <Field
                        label={kind === "venue"
                            ? "Venue Name"
                            : subcategory
                            ? "Subcategory Name"
                            : "Category Name"}
                    >
                        <input
                            required
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    {kind === "venue" && (
                        <>
                            <Field label="Address">
                                <input
                                    required
                                    value={address}
                                    onChange={(event) => setAddress(event.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Description">
                                <textarea
                                    required
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    className={`${inputClass} min-h-24`}
                                />
                            </Field>
                        </>
                    )}
                    <button className={buttonPrimary}>Send for approval</button>
                </form>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Your Pending Requests</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Only your requests awaiting moderator review are shown here.
                    </p>
                    {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
                    <div className="mt-4 space-y-3">
                        {requests.map((request) => (
                            <article
                                key={request.id}
                                className={`rounded-xl border p-4 ${
                                    request.status === "Approved"
                                        ? "border-emerald-300 bg-emerald-50"
                                        : request.status === "Rejected"
                                        ? "border-rose-300 bg-rose-50"
                                        : "border-amber-300 bg-amber-50"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-bold uppercase text-emerald-700">
                                            {request.kind === "subcategory"
                                                ? "Subcategory"
                                                : request.kind === "venue"
                                                ? "Venue"
                                                : "Category"}
                                        </p>
                                        <h3 className="mt-1 font-black">
                                            {request.parent
                                                ? `${request.parent} / ${request.name}`
                                                : request.name}
                                        </h3>
                                    </div>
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
                                {request.address && (
                                    <p className="mt-1 text-sm text-slate-600">{request.address}</p>
                                )}
                                {request.status === "Rejected" && (
                                    <div className="mt-3 rounded-lg border border-rose-200 bg-white/70 p-3 text-sm">
                                        <p className="font-bold text-rose-700">Rejected</p>
                                        <p className="mt-1 text-rose-700">
                                            {request.rejectionReason?.trim() ||
                                                "The moderator did not provide a rejection reason."}
                                        </p>
                                    </div>
                                )}
                            </article>
                        ))}
                        {!loading && requests.length === 0 && !error && (
                            <p className="py-5 text-sm text-slate-500">
                                You have no pending venue or category requests.
                            </p>
                        )}
                        {loading && (
                            <p className="py-5 text-sm text-slate-500">Loading your requests...</p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
