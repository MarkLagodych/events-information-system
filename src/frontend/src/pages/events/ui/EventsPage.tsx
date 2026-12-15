import type { Pagination } from "../../../shared/api/types";
import type { EventRecord, CategoryRecord } from "../../../entities/catalog";
import { getRegistrationStatus } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import { EventCard } from "./EventCard";
import { EventsHero } from "./EventsHero";
import { EventSearch } from "./EventSearch";
import type { EventFilters } from "./EventSearch";

interface EventsPageProps {
    events: EventRecord[];
    pagination: Pagination;
    categories: CategoryRecord[];
    loading: boolean;
    error: string;
    filters: EventFilters;
    registration: {
        registeredIds: string[];
        pendingPaymentIds: string[];
        currentTime: number;
        onRegister: (event: EventRecord) => void;
    };
    onOpen: (id: string) => void;
}

export function EventsPage({
    events,
    pagination,
    categories,
    loading,
    error,
    filters,
    registration,
    onOpen
}: EventsPageProps) {
    return (
        <>
            <EventsHero />
            <EventSearch categories={categories} filters={filters} />
            <div className="mt-10 flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">Events</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {pagination.totalItems} events found
                    </p>
                </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                    <EventCard
                        key={event.id}
                        event={event}
                        registration={getRegistrationStatus(event, {
                            registered: registration.registeredIds.includes(event.id),
                            paymentPending: registration.pendingPaymentIds.includes(event.id),
                            currentTime: registration.currentTime,
                        }, "Register")}
                        onOpen={() => onOpen(event.id)}
                        onRegister={() => registration.onRegister(event)}
                    />
                ))}
                {events.length === 0 && (
                    <div className={`p-10 text-center ${cardClass} md:col-span-2 xl:col-span-3`}>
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
            </div>
            <PaginationControls
                pagination={pagination}
            />
        </>
    );
}
