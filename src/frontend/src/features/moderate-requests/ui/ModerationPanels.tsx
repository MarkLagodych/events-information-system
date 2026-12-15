import { useLocalPage } from "../../../shared/api/useLocalPage";
import { UserLink } from "../../../entities/user";
import type { ServerPage } from "../../../shared/api/types";
import { Button } from "../../../shared/ui/atoms/Button";
import type { EventRecord, VenueRecord } from "../../../entities/catalog";
import { buttonSecondary, cardClass } from "../../../shared/ui/styles";
import { formatEventDate } from "../../../entities/catalog";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import type { Suggestion } from "../../../entities/suggestion";

export function PendingEventsPanel(
    { events, onApprove, onReject }: {
        events: EventRecord[];
        onApprove: (id: string) => void;
        onReject: (id: string) => void;
    },
) {
    const page = useLocalPage(events, 10);
    return (
        <section className={`${cardClass} p-6`}>
            <h2 className="text-xl font-black">Events Pending Approval</h2>
            <div className="mt-4 space-y-3">
                {page.items.map((event) => (
                    <div key={event.id} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex-1">
                            <h3 className="font-black">{event.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                <UserLink
                                    id={event.owner}
                                    name={event.organizer}
                                />{" "}
                                · {formatEventDate(event.start)}
                            </p>
                            <dl className="mt-3 grid gap-1 text-sm">
                                <dt className="font-bold">Event ID / Status</dt>
                                <dd>{event.id} / {event.status}</dd>
                                <dt className="font-bold">Description</dt>
                                <dd>{event.description}</dd>
                                <dt className="font-bold">End</dt>
                                <dd>{formatEventDate(event.end)}</dd>
                                <dt className="font-bold">Category</dt>
                                <dd>{event.category} (#{event.categoryId})</dd>
                                <dt className="font-bold">Venue</dt>
                                <dd>{event.venue} (#{event.venueId}) · {event.address}</dd>
                                <dt className="font-bold">Capacity</dt>
                                <dd>{event.capacity ?? "Unlimited"}</dd>
                                <dt className="font-bold">Tickets</dt>
                                <dd>
                                    {event.ticketTypes.length
                                        ? event.ticketTypes
                                            .map((ticket) =>
                                                `${ticket.name} (${ticket.price}, #${
                                                    ticket.id ?? "—"
                                                })`
                                            )
                                            .join(" · ")
                                        : "Free to register"}
                                </dd>
                                <dt className="font-bold">Advance payment</dt>
                                <dd>
                                    {event.advancePaymentRequired ? "Required" : "Not required"}
                                </dd>
                                <dt className="font-bold">Reviewed by</dt>
                                <dd>
                                    {event.reviewedById
                                        ? <UserLink id={event.reviewedById} />
                                        : "Not reviewed"}
                                </dd>
                                {event.rejectionReason && <dd>{event.rejectionReason}</dd>}
                            </dl>
                            {event.advancePaymentRequired && (
                                <p className="mt-1 text-xs font-bold text-amber-700">
                                    Advance payment required
                                </p>
                            )}
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button
                                onClick={() => onApprove(event.id)}
                                variant="primary"
                            >
                                Approve
                            </Button>
                            <Button
                                onClick={() => onReject(event.id)}
                                variant="secondary"
                            >
                                Reject
                            </Button>
                        </div>
                    </div>
                ))}
                <PaginationControls pagination={page} />
                {events.length === 0 && (
                    <p className="mt-4 text-sm text-slate-500">
                        No events are waiting for approval.
                    </p>
                )}
            </div>
        </section>
    );
}

export function ApprovedVenuesPanel(
    {
        venuesPage,
        onEdit,
        onDelete,
    }: {
        venuesPage: ServerPage<VenueRecord>;
        onEdit: (venue: VenueRecord) => void;
        onDelete: (venue: VenueRecord) => void;
    },
) {
    const venues = venuesPage.items;
    return (
        <section className={`${cardClass} p-6`}>
            <h2 className="text-xl font-black">Approved Venues</h2>
            <div className="mt-4 space-y-3">
                {venues.map((venue) => (
                    <div key={venue.id} className="rounded-2xl bg-slate-50 p-4">
                        <h3 className="font-black">{venue.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{venue.address}</p>
                        <p className="text-sm">{venue.description}</p>
                        <p className="text-sm">#{venue.id} · {venue.status}</p>
                        {venue.proposedById &&
                            (
                                <p className="text-sm">
                                    Proposed by: <UserLink id={venue.proposedById} />
                                </p>
                            )}
                        {venue.reviewedById &&
                            (
                                <p className="text-sm">
                                    Reviewed by: <UserLink id={venue.reviewedById} />
                                </p>
                            )}
                        <button
                            onClick={() => onEdit(venue)}
                            className={`${buttonSecondary} mt-4`}
                        >
                            Edit Venue
                        </button>
                        <Button variant="secondary" onClick={() => onDelete(venue)}>Delete</Button>
                    </div>
                ))}
                {venuesPage.loading && <p>Loading venues...</p>}
                {venuesPage.error && <p role="alert">{venuesPage.error}</p>}
                {!venuesPage.loading && !venuesPage.error && venues.length === 0 && (
                    <p className="mt-4 text-sm text-slate-500">
                        No approved venues are available.
                    </p>
                )}
            </div>
            <PaginationControls
                pagination={venuesPage}
            />
        </section>
    );
}

export function SuggestionRequestsPanel(
    { suggestions, onReview }: {
        suggestions: Suggestion[];
        onReview: (suggestion: Suggestion, approved: boolean) => void;
    },
) {
    const page = useLocalPage(suggestions, 10);
    return (
        <section className={`${cardClass} p-6 xl:col-span-2`}>
            <h2 className="text-xl font-black">Venue and Category Requests</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
                {page.items.map((suggestion) => (
                    <div
                        key={suggestion.id}
                        className="rounded-xl bg-slate-50 p-4"
                    >
                        <p className="text-xs font-bold uppercase text-emerald-700">
                            {suggestion.kind === "venue" ? "Venue" : "Category"}
                        </p>
                        <h3 className="mt-1 font-black">
                            {suggestion.parent
                                ? `${suggestion.parent} / ${suggestion.name}`
                                : suggestion.name}
                        </h3>
                        {suggestion.address && (
                            <p className="text-sm text-slate-600">
                                {suggestion.address}
                            </p>
                        )}
                        <dl className="mt-2 text-sm">
                            {suggestion.kind === "venue" &&
                                (
                                    <>
                                        <dt>Description</dt>
                                        <dd>
                                            {suggestion.description ||
                                                "—"}
                                        </dd>
                                    </>
                                )}
                            <dt>Request ID / Status</dt>
                            <dd>{suggestion.requestId} / {suggestion.status}</dd>
                            <dt>Proposed by</dt>
                            <dd>
                                <UserLink id={suggestion.proposedById} />
                            </dd>
                            <dt>Reviewed by</dt>
                            <dd>
                                {suggestion.reviewedById
                                    ? <UserLink id={suggestion.reviewedById} />
                                    : "Not reviewed"}
                            </dd>
                            {suggestion.rejectionReason &&
                                (
                                    <>
                                        <dt>Rejection reason</dt>
                                        <dd>
                                            {suggestion.rejectionReason}
                                        </dd>
                                    </>
                                )}
                        </dl>
                        <div className="mt-4 flex gap-2">
                            <Button
                                onClick={() => onReview(suggestion, true)}
                                variant="primary"
                            >
                                Approve
                            </Button>
                            <Button
                                onClick={() => onReview(suggestion, false)}
                                variant="secondary"
                            >
                                Reject
                            </Button>
                        </div>
                    </div>
                ))}
                <PaginationControls pagination={page} />
                {suggestions.length === 0 && (
                    <p className="text-sm text-slate-500">
                        No requests are waiting for review.
                    </p>
                )}
            </div>
        </section>
    );
}
