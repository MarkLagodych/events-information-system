import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { EventRecord, VenueRecord } from "../../../entities/catalog/index.ts";
import { cardClass, buttonSecondary } from "../../../shared/ui/styles.ts";
import { formatEventDate } from "../../../entities/catalog/index.ts";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination.tsx";
import type { Suggestion } from "../../../entities/suggestion/index.ts";

export function PendingEventsPanel(
    { events, onApprove, onReject }: {
        events: EventRecord[];
        onApprove: (id: string) => void;
        onReject: (id: string) => void;
    },
) {
    return (
        <section className={`${cardClass} p-6`}>
            <h2 className="text-xl font-black">Events Pending Approval</h2>
            <div className="mt-4 space-y-3">
                {events.map((event) => (
                    <div key={event.id} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex-1">
                            <h3 className="font-black">{event.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                {event.organizer} · {formatEventDate(event.start)}
                            </p>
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
        venues,
        venuesPage,
        venuesTotalPages,
        venuesTotalItems,
        onVenuesPageChange,
        onEdit,
    }: {
        venues: VenueRecord[];
        venuesPage: number;
        venuesTotalPages: number;
        venuesTotalItems: number;
        onVenuesPageChange: (page: number) => void;
        onEdit: (venue: VenueRecord) => void;
    },
) {
    return (
        <section className={`${cardClass} p-6`}>
            <h2 className="text-xl font-black">Approved Venues</h2>
            <div className="mt-4 space-y-3">
                {venues.map((venue) => (
                    <div key={venue.id} className="rounded-2xl bg-slate-50 p-4">
                        <h3 className="font-black">{venue.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">{venue.address}</p>
                        <button
                            onClick={() => onEdit(venue)}
                            className={`${buttonSecondary} mt-4`}
                        >
                            Edit Venue
                        </button>
                    </div>
                ))}
                {venues.length === 0 && (
                    <p className="mt-4 text-sm text-slate-500">
                        No approved venues are available.
                    </p>
                )}
            </div>
            <PaginationControls
                currentPage={venuesPage}
                totalPages={venuesTotalPages}
                totalItems={venuesTotalItems}
                onPageChange={onVenuesPageChange}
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
    return (
        <section className={`${cardClass} p-6 xl:col-span-2`}>
            <h2 className="text-xl font-black">Venue and Category Requests</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
                {suggestions.map((suggestion) => (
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
                {suggestions.length === 0 && (
                    <p className="text-sm text-slate-500">
                        No requests are waiting for review.
                    </p>
                )}
            </div>
        </section>
    );
}
