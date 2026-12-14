import { formatEventDate } from "../services/eventMapper.ts";
import { CategoryRecord, EventRecord } from "../types.ts";
import { buttonPrimary, cardClass, inputClass } from "../components/utils.tsx";
import { CategorySelector } from "../components/CategorySelector.tsx";

export function EventsPage(
    {
        events,
        categories,
        loading,
        error,
        query,
        setQuery,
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
        setCategory: (category: CategoryRecord | null) => void;
        onOpen: (id: string) => void;
        onRegister: (event: EventRecord) => void;
        registeredIds: string[];
        pendingPaymentIds: string[];
        currentTime: number;
    },
) {
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const allEvents = events;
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

            <section
                className={`relative -mt-5 mx-3 p-4 sm:mx-8 sm:p-5 ${cardClass}`}
            >
                <div className="flex flex-col gap-2">
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className={inputClass}
                        placeholder="Search events, seminars, venues..."
                    />
                    <CategorySelector
                        displayType="filter"
                        categoriesById={categoriesById}
                        onSelect={setCategory}
                    />
                </div>
            </section>

            <div className="mt-10 flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">Events</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {allEvents.length} events found
                    </p>
                </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {allEvents.map((event) => (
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
                                <strong className="text-sm text-slate-900">
                                    {event.price}
                                </strong>
                                <button
                                    disabled={new Date(event.start).getTime() <=
                                            currentTime ||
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
                                        : new Date(event.start).getTime() <=
                                                currentTime
                                        ? "Registration closed"
                                        : event.capacity != null &&
                                                event.attendees >=
                                                    event.capacity
                                        ? "Sold Out"
                                        : "Register"}
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {allEvents.length === 0 && (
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
