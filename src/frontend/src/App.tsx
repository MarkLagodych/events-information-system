import { useEffect, useMemo, useState } from "react";
import "./App.css";

type SuggestionDraft = {
    kind: "venue" | "category" | "subcategory";
    name: string;
    address?: string;
    description?: string;
    parent?: string;
};

type Suggestion = SuggestionDraft & { id: string };
type CategoryEditor = {
    mode: "add-category" | "edit-category" | "add-subcategory";
    category: string;
    parent: string;
};

type TicketType = { name: string; price: string };
type EventReview = { id: string; author: string; rating: number; comment: string };
type EventRecord = {
    id: string;
    title: string;
    category: string;
    subcategory: string;
    start: string;
    end: string;
    venue: string;
    address: string;
    capacity: number | null;
    attendees: number;
    ticketTypes: TicketType[];
    price: string;
    status: string;
    organizer: string;
    description: string;
    emoji: string;
    rating: number | null;
    reviews: EventReview[];
    owner?: string;
};
type CategoryRecord = { name: string; children: string[] };
type VenueRecord = {
    id: number;
    name: string;
    address: string;
    description: string;
    status: string;
};
type UserRecord = { id: number; name: string; email: string; role: string; active: boolean };
const initialEvents: EventRecord[] = [
    {
        id: "EVT-2026-001",
        title: "React Brno Meetup",
        category: "Education",
        subcategory: "Programming",
        start: "Oct 24, 2026, 6:00 PM",
        end: "Oct 24, 2026, 9:00 PM",
        venue: "Impact Hub Brno",
        address: "Cyrilská 7, Brno",
        capacity: 120,
        attendees: 87,
        ticketTypes: [{ name: "General admission", price: "Free" }],
        price: "Free",
        status: "Approved",
        organizer: "Jan Novák",
        description:
            "An evening for frontend developers: React, TypeScript, testing, and networking.",
        emoji: "⚛️",
        rating: 4.8,
        reviews: [],
    },
    {
        id: "EVT-2026-002",
        title: "Jazz Under the Stars",
        category: "Culture",
        subcategory: "Concert",
        start: "Oct 30, 2026, 7:30 PM",
        end: "Oct 30, 2026, 10:30 PM",
        venue: "Summer Stage at the Exhibition Grounds",
        address: "Exhibition Grounds 405/1, Prague",
        capacity: 600,
        attendees: 421,
        ticketTypes: [
            { name: "Standard", price: "CZK 390" },
            { name: "Premium", price: "CZK 690" },
        ],
        price: "CZK 390–690",
        status: "Approved",
        organizer: "Blue Note Events",
        description:
            "An intimate jazz concert featuring three Czech bands and an international guest.",
        emoji: "🎷",
        rating: 4.6,
        reviews: [],
    },
    {
        id: "EVT-2026-003",
        title: "Practical AI for Businesses",
        category: "Education",
        subcategory: "Seminar",
        start: "Nov 5, 2026, 9:00 AM",
        end: "Nov 5, 2026, 3:30 PM",
        venue: "Tech Tower",
        address: "Koterovská 2827/152, Pilsen",
        capacity: 80,
        attendees: 64,
        ticketTypes: [{ name: "General admission", price: "CZK 1,290" }],
        price: "CZK 1,290",
        status: "Pending approval",
        organizer: "Digital Future z.s.",
        description:
            "A practical seminar on using generative AI, automation, and security in business.",
        emoji: "🤖",
        rating: null,
        reviews: [],
    },
    {
        id: "EVT-2026-004",
        title: "Run for the Park",
        category: "Sports",
        subcategory: "Running",
        start: "Nov 8, 2026, 10:00 AM",
        end: "Nov 8, 2026, 1:00 PM",
        venue: "Luzanky Park",
        address: "Luzanky Park, Brno",
        capacity: null,
        attendees: 218,
        ticketTypes: [{ name: "General admission", price: "Pay what you can" }],
        price: "Pay what you can",
        status: "Approved",
        organizer: "Brno Runs",
        description:
            "A community 5K and 10K run. Proceeds support restoring green space in the city park.",
        emoji: "🏃",
        rating: 4.9,
        reviews: [],
    },
    {
        id: "EVT-2026-005",
        title: "Public Forum: A City for People",
        category: "Community",
        subcategory: "Discussion",
        start: "Nov 12, 2026, 6:00 PM",
        end: "Nov 12, 2026, 8:00 PM",
        venue: "Hybernska Campus",
        address: "Hybernska 4, Prague",
        capacity: 150,
        attendees: 104,
        ticketTypes: [{ name: "General admission", price: "Free" }],
        price: "Free",
        status: "Approved",
        organizer: "City 2030",
        description:
            "A public discussion about affordable housing, transport, and quality public spaces.",
        emoji: "🏙️",
        rating: null,
        reviews: [],
    },
];

const initialCategories: CategoryRecord[] = [
    { name: "Education", children: ["Seminar", "Lecture", "Programming", "Workshop"] },
    { name: "Culture", children: ["Concert", "Exhibition", "Theater"] },
    { name: "Sports", children: ["Running", "Cycling", "Fitness"] },
    { name: "Community", children: ["Meetup", "Discussion", "Demonstration"] },
];

const initialVenues: VenueRecord[] = [
    {
        id: 1,
        name: "Impact Hub Brno",
        address: "Cyrilská 7, Brno",
        description: "Coworking and conference spaces.",
        status: "Approved",
    },
    {
        id: 2,
        name: "Tech Tower",
        address: "Koterovská 2827/152, Pilsen",
        description: "A modern technology center.",
        status: "Pending approval",
    },
    {
        id: 3,
        name: "Hybernska Campus",
        address: "Hybernska 4, Prague",
        description: "A cultural and educational center.",
        status: "Approved",
    },
];

const initialUsers: UserRecord[] = [
    {
        id: 1,
        name: "Anna Dvořáková",
        email: "anna@example.cz",
        role: "Registered User",
        active: true,
    },
    { id: 2, name: "Petr Svoboda", email: "petr@example.cz", role: "Moderator", active: true },
    {
        id: 3,
        name: "Lucie Malá",
        email: "lucie@example.cz",
        role: "Registered User",
        active: true,
    },
];

const buttonPrimary =
    "rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50";
const buttonSecondary =
    "rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50";
const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";
const cardClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";

export function App() {
    const [page, setPage] = useState("events");
    const [role, setRole] = useState("Unregistered");
    const [events, setEvents] = useState(initialEvents);
    const [venues, setVenues] = useState(initialVenues);
    const [users, setUsers] = useState(initialUsers);
    const [categories, setCategories] = useState(initialCategories);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState(["EVT-2026-001"]);
    const [registrationEventId, setRegistrationEventId] = useState<string | null>(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const [notice, setNotice] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());
        updateTime();
        const interval = window.setInterval(updateTime, 60_000);
        return () => window.clearInterval(interval);
    }, []);

    const isRegistered = role !== "Unregistered";
    const canModerate = role === "Moderator" || role === "Administrator";
    const isAdmin = role === "Administrator";
    const selectedEvent = events.find((event) => event.id === selectedEventId);
    const registrationEvent = events.find((event) => event.id === registrationEventId);
    const selectedTicket = registrationEvent?.ticketTypes.find((ticket) =>
        ticket.name === selectedTicketType
    );
    const paymentRequired = selectedTicket != null && selectedTicket.price.toLowerCase() !== "free";

    const visibleEvents = useMemo(() => {
        return events.filter((event) => {
            const text =
                `${event.title} ${event.category} ${event.subcategory} ${event.venue} ${event.address} ${event.description}`
                    .toLowerCase();
            const matchesQuery = text.includes(query.toLowerCase());
            const matchesCategory = category === "All" || event.category === category;
            const allowedByStatus = event.status === "Approved" || canModerate;
            return matchesQuery && matchesCategory && allowedByStatus;
        });
    }, [events, query, category, canModerate]);

    function flash(message: string) {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }

    function navigate(nextPage: string) {
        setPage(nextPage);
        setSelectedEventId(null);
        setMobileMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function registerForEvent(event: EventRecord) {
        if (!isRegistered) {
            return flash("Switch to a registered user role to register for an event.");
        }
        if (registeredIds.includes(event.id)) return;
        if (event.capacity != null && event.attendees >= event.capacity) {
            return flash("This event has reached its capacity.");
        }
        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
        setPaymentConfirmed(false);
    }

    function confirmRegistration() {
        if (!registrationEvent || (paymentRequired && !paymentConfirmed)) return;
        if (
            registrationEvent.capacity != null &&
            registrationEvent.attendees >= registrationEvent.capacity
        ) {
            setRegistrationEventId(null);
            flash("This event has reached its capacity.");
            return;
        }
        setRegisteredIds((prev) => [...prev, registrationEvent.id]);
        setCalendarIds((prev) =>
            prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
        );
        setEvents((prev) =>
            prev.map((event) =>
                event.id === registrationEvent.id
                    ? { ...event, attendees: event.attendees + 1 }
                    : event
            )
        );
        setRegistrationEventId(null);
        flash("Registration confirmed. The event was added to your calendar.");
    }

    function submitEventReview(eventId, rating, comment) {
        if (!registeredIds.includes(eventId)) return;
        const event = events.find((item) => item.id === eventId);
        if (!event || new Date(event.end).getTime() >= currentTime) return;
        const review = {
            id: `REV-${eventId}-current-attendee`,
            author: "Current attendee",
            rating,
            comment,
        };
        setEvents((prev) =>
            prev.map((item) => {
                if (item.id !== eventId) return item;
                const reviews = [
                    ...item.reviews.filter((entry) => entry.author !== review.author),
                    review,
                ];
                return {
                    ...item,
                    reviews,
                    rating: reviews.reduce((total, entry) => total + entry.rating, 0) /
                        reviews.length,
                };
            })
        );
        flash("Your review has been posted.");
    }

    function removeEventReview(eventId, reviewId) {
        setEvents((prev) =>
            prev.map((item) => {
                if (item.id !== eventId) return item;
                const reviews = item.reviews.filter((review) => review.id !== reviewId);
                return {
                    ...item,
                    reviews,
                    rating: reviews.length
                        ? reviews.reduce((total, review) => total + review.rating, 0) /
                            reviews.length
                        : null,
                };
            })
        );
        flash("Review removed.");
    }

    function toggleCalendar(id) {
        if (!isRegistered) return flash("Your personal calendar is available to registered users.");
        setCalendarIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }

    function approveEvent(id) {
        setEvents((prev) =>
            prev.map((event) => event.id === id ? { ...event, status: "Approved" } : event)
        );
        flash("Event approved.");
    }

    function submitSuggestion(suggestion: SuggestionDraft) {
        setSuggestions((prev) => [...prev, { ...suggestion, id: `SUG-${Date.now()}` }]);
        flash("Suggestion submitted for moderator review.");
    }

    function reviewSuggestion(suggestion: Suggestion, approved: boolean) {
        if (approved && suggestion.kind === "venue") {
            setVenues((prev) => [...prev, {
                id: Date.now(),
                name: suggestion.name,
                address: suggestion.address,
                description: suggestion.description || "",
                status: "Approved",
            }]);
        }
        if (approved && suggestion.kind === "category") {
            setCategories((prev) => [...prev, { name: suggestion.name, children: [] }]);
        }
        if (approved && suggestion.kind === "subcategory") {
            setCategories((prev) =>
                prev.map((item) =>
                    item.name === suggestion.parent
                        ? { ...item, children: [...item.children, suggestion.name] }
                        : item
                )
            );
        }
        setSuggestions((prev) => prev.filter((item) => item.id !== suggestion.id));
        flash(approved ? "Suggestion approved." : "Suggestion declined.");
    }

    function renderPage() {
        if (selectedEvent) {
            return (
                <EventDetail
                    event={selectedEvent}
                    registered={registeredIds.includes(selectedEvent.id)}
                    inCalendar={calendarIds.includes(selectedEvent.id)}
                    currentTime={currentTime}
                    onBack={() => setSelectedEventId(null)}
                    onRegister={() => registerForEvent(selectedEvent)}
                    onCalendar={() => toggleCalendar(selectedEvent.id)}
                    canModerate={canModerate}
                    onSubmitReview={(rating, comment) =>
                        submitEventReview(selectedEvent.id, rating, comment)}
                    onRemoveReview={(reviewId) => removeEventReview(selectedEvent.id, reviewId)}
                />
            );
        }

        if (page === "calendar") {
            return (
                <CalendarPage
                    events={events.filter((event) => calendarIds.includes(event.id))}
                    onOpen={setSelectedEventId}
                />
            );
        }

        if (page === "my-events") {
            return (
                <MyEventsPage
                    events={events.filter((event) => event.owner === "Current user")}
                    onOpen={setSelectedEventId}
                />
            );
        }

        if (page === "create") {
            return (
                <CreateEventPage
                    venues={venues}
                    categories={categories}
                    onSuggest={submitSuggestion}
                    onCreate={(data) => {
                        const id = `EVT-2026-${String(events.length + 1).padStart(3, "0")}`;
                        setEvents((
                            prev,
                        ) => [{
                            ...data,
                            id,
                            owner: "Current user",
                            attendees: 0,
                            ticketTypes: data.ticketTypes,
                            reviews: [],
                            rating: null,
                            status: "Pending approval",
                        }, ...prev]);
                        flash("Event created and submitted for approval.");
                        navigate("events");
                    }}
                />
            );
        }

        if (page === "moderation") {
            return (
                <ModerationPage
                    events={events}
                    venues={venues}
                    setVenues={setVenues}
                    setEvents={setEvents}
                    suggestions={suggestions}
                    onReviewSuggestion={reviewSuggestion}
                    onApprove={approveEvent}
                    flash={flash}
                />
            );
        }
        if (page === "categories") {
            return (
                <CategoriesPage
                    categories={categories}
                    setCategories={setCategories}
                    setEvents={setEvents}
                />
            );
        }
        if (page === "users") return <UsersPage users={users} setUsers={setUsers} flash={flash} />;

        return (
            <EventsPage
                events={visibleEvents}
                categories={categories}
                query={query}
                setQuery={setQuery}
                category={category}
                setCategory={setCategory}
                onOpen={setSelectedEventId}
                onRegister={registerForEvent}
                registeredIds={registeredIds}
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {notice && (
                <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl">
                    ✓ {notice}
                </div>
            )}

            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <button
                        onClick={() => navigate("events")}
                        className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900"
                    >
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
                            E
                        </span>
                        Eventis
                    </button>
                    <nav className="hidden items-center gap-1 lg:flex">
                        <NavButton active={page === "events"} onClick={() => navigate("events")}>
                            Events
                        </NavButton>
                        {isRegistered && (
                            <NavButton
                                active={page === "calendar"}
                                onClick={() => navigate("calendar")}
                            >
                                My Calendar
                            </NavButton>
                        )}
                        {isRegistered && (
                            <NavButton
                                active={page === "my-events"}
                                onClick={() => navigate("my-events")}
                            >
                                My Events
                            </NavButton>
                        )}
                        {isRegistered && (
                            <NavButton
                                active={page === "create"}
                                onClick={() => navigate("create")}
                            >
                                Create Event
                            </NavButton>
                        )}
                        {canModerate && (
                            <NavButton
                                active={page === "moderation"}
                                onClick={() => navigate("moderation")}
                            >
                                Moderation
                            </NavButton>
                        )}
                        {canModerate && (
                            <NavButton
                                active={page === "categories"}
                                onClick={() => navigate("categories")}
                            >
                                Categories
                            </NavButton>
                        )}
                        {isAdmin && (
                            <NavButton
                                active={page === "users"}
                                onClick={() => navigate("users")}
                            >
                                Users
                            </NavButton>
                        )}
                    </nav>

                    <div className="hidden items-center gap-2 md:flex">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Role
                        </span>
                        <select
                            value={role}
                            onChange={(e) => {
                                setRole(e.target.value);
                                navigate("events");
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-emerald-500"
                        >
                            <option>Unregistered</option>
                            <option>Registered User</option>
                            <option>Moderator</option>
                            <option>Administrator</option>
                        </select>
                    </div>

                    <button
                        onClick={() => setMobileMenu((v) => !v)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold lg:hidden"
                    >
                        Menu
                    </button>
                </div>

                {mobileMenu && (
                    <div className="border-t border-slate-200 bg-white px-4 py-6 lg:hidden">
                        <div className="grid gap-4">
                            <MobileNav onClick={() => navigate("events")}>Events</MobileNav>
                            {isRegistered && (
                                <MobileNav onClick={() => navigate("calendar")}>
                                    My Calendar
                                </MobileNav>
                            )}
                            {isRegistered && (
                                <MobileNav onClick={() => navigate("my-events")}>
                                    My Events
                                </MobileNav>
                            )}
                            {isRegistered && (
                                <MobileNav onClick={() => navigate("create")}>
                                    Create Event
                                </MobileNav>
                            )}
                            {canModerate && (
                                <MobileNav onClick={() => navigate("moderation")}>
                                    Moderation
                                </MobileNav>
                            )}
                            {canModerate && (
                                <MobileNav onClick={() => navigate("categories")}>
                                    Categories
                                </MobileNav>
                            )}
                            {isAdmin && (
                                <MobileNav onClick={() => navigate("users")}>Users</MobileNav>
                            )}
                            <select
                                value={role}
                                onChange={(e) => {
                                    setRole(e.target.value);
                                    navigate("events");
                                }}
                                className={`${inputClass} mt-2`}
                            >
                                <option>Unregistered</option>
                                <option>Registered User</option>
                                <option>Moderator</option>
                                <option>Administrator</option>
                            </select>
                        </div>
                    </div>
                )}
            </header>

            {registrationEvent && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="registration-title"
                        onSubmit={(event) => {
                            event.preventDefault();
                            confirmRegistration();
                        }}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <div>
                            <h2 id="registration-title" className="text-xl font-black">
                                Register for {registrationEvent.title}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Choose an admission type to continue.
                            </p>
                        </div>
                        <Field label="Ticket category">
                            <select
                                required
                                value={selectedTicketType}
                                onChange={(event) => setSelectedTicketType(event.target.value)}
                                className={inputClass}
                            >
                                {registrationEvent.ticketTypes.map((ticket) => (
                                    <option key={ticket.name} value={ticket.name}>
                                        {ticket.name} · {ticket.price}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        {paymentRequired && (
                            <label className="flex items-start gap-3 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={paymentConfirmed}
                                    onChange={(event) => setPaymentConfirmed(event.target.checked)}
                                    className="mt-1"
                                />
                                <span>
                                    I confirm that I have paid {selectedTicket?.price}{" "}
                                    for this ticket. No payment is processed by this prototype.
                                </span>
                            </label>
                        )}
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setRegistrationEventId(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button
                                disabled={paymentRequired && !paymentConfirmed}
                                className={buttonPrimary}
                            >
                                Confirm Registration
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{renderPage()}</main>

            <footer className="mt-10 border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                    <p>Eventis · event management information system</p>
                    <p>React + Tailwind CSS · student prototype</p>
                </div>
            </footer>
        </div>
    );
}

function NavButton({ active, onClick, children }) {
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

function MobileNav({ onClick, children }) {
    return (
        <button
            onClick={onClick}
            className="rounded-xl bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700"
        >
            {children}
        </button>
    );
}

function SectionHeading({ eyebrow, title, text, action }) {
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

function EventsPage(
    {
        events,
        categories,
        query,
        setQuery,
        category,
        setCategory,
        onOpen,
        onRegister,
        registeredIds,
    },
) {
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
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={inputClass}
                    >
                        <option>All</option>
                        {categories.map((item) => <option key={item.name}>{item.name}</option>)}
                    </select>
                </div>
            </section>

            <div className="mt-10 flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black">Upcoming Events</h2>
                    <p className="mt-1 text-sm text-slate-500">{events.length} events found</p>
                </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                    <article
                        key={event.id}
                        className={`${cardClass} flex overflow-hidden flex-col transition hover:-translate-y-1 hover:shadow-lg`}
                    >
                        <button
                            onClick={() => onOpen(event.id)}
                            className="grid h-40 place-items-center bg-gradient-to-br from-slate-100 to-emerald-100 text-6xl"
                        >
                            {event.emoji}
                        </button>
                        <div className="flex flex-1 flex-col p-5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                    {event.category} · {event.subcategory}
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
                                <p>📅 {event.start}</p>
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
                                    disabled={registeredIds.includes(event.id) ||
                                        (event.capacity != null &&
                                            event.attendees >= event.capacity)}
                                    onClick={() => onRegister(event)}
                                    className={buttonPrimary}
                                >
                                    {registeredIds.includes(event.id)
                                        ? "Registered"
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

            {events.length === 0 && (
                <div className={`mt-6 p-10 text-center ${cardClass}`}>
                    <p className="text-lg font-bold">No events match your filters.</p>
                </div>
            )}
        </>
    );
}

function EventDetail(
    {
        event,
        registered,
        inCalendar,
        onBack,
        onRegister,
        onCalendar,
        canModerate,
        onSubmitReview,
        onRemoveReview,
        currentTime,
    },
) {
    const [reviewRating, setReviewRating] = useState("5");
    const [reviewComment, setReviewComment] = useState("");
    const eventEnded = currentTime > 0 && new Date(event.end).getTime() < currentTime;
    const eventFull = event.capacity != null && event.attendees >= event.capacity;
    const fill = event.capacity
        ? Math.min(100, Math.round(event.attendees / event.capacity * 100))
        : 30;
    return (
        <div>
            <button
                onClick={onBack}
                className="mb-5 font-semibold text-emerald-700 hover:underline"
            >
                ← Back to events
            </button>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="grid min-h-64 place-items-center bg-gradient-to-br from-emerald-100 via-violet-50 to-slate-100 text-8xl">
                        {event.emoji}
                    </div>
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.category}
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                                {event.subcategory}
                            </span>
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.status}
                            </span>
                        </div>
                        <h1 className="mt-4 text-3xl font-black sm:text-4xl">{event.title}</h1>
                        <p className="mt-5 leading-7 text-slate-600">{event.description}</p>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            <Info title="Event ID" value={event.id} />
                            <Info title="Start" value={event.start} />
                            <Info title="End" value={event.end} />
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
                            {event.attendees}
                            {event.capacity ? ` / ${event.capacity}` : ""}
                        </p>
                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-emerald-600"
                                style={{ width: `${fill}%` }}
                            />
                        </div>
                        <p className="mt-2 text-sm text-slate-500">
                            {event.capacity
                                ? `${Math.max(0, event.capacity - event.attendees)} spots available`
                                : "Unlimited capacity"}
                        </p>
                    </div>
                    <div className={`${cardClass} space-y-3 p-6`}>
                        <button
                            onClick={onRegister}
                            disabled={registered || eventFull}
                            className={`${buttonPrimary} w-full`}
                        >
                            {registered
                                ? "Already registered"
                                : eventFull
                                ? "Sold Out"
                                : "Register for event"}
                        </button>
                        <button onClick={onCalendar} className={`${buttonSecondary} w-full`}>
                            {inCalendar ? "Remove from calendar" : "Add to calendar"}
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
                                        <span className="text-sm font-bold text-amber-600">
                                            ★ {review.rating}/5
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
                                    {canModerate && (
                                        <button
                                            onClick={() => onRemoveReview(review.id)}
                                            className={`${buttonSecondary} mt-3`}
                                        >
                                            Remove Comment
                                        </button>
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

function Info({ title, value }) {
    return (
        <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{title}</p>
            <p className="mt-1 font-semibold text-slate-800">{value}</p>
        </div>
    );
}

function CalendarPage({ events, onOpen }) {
    return (
        <>
            <SectionHeading
                eyebrow="Personal Overview"
                title="My Calendar"
                text="Events you registered for or added manually."
                action={null}
            />
            <div className="grid gap-4">
                {events.map((event) => (
                    <button
                        key={event.id}
                        onClick={() => onOpen(event.id)}
                        className={`${cardClass} flex items-center gap-4 p-5 text-left transition hover:border-emerald-300 hover:shadow-md`}
                    >
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-3xl">
                            {event.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-black">{event.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                {event.start} · {event.venue}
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
            <div className="mt-6 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-800">
                <strong>Coming later:</strong> export or sync with Google Calendar.
            </div>
        </>
    );
}

function MyEventsPage({ events, onOpen }) {
    return (
        <>
            <SectionHeading
                eyebrow="Event Manager"
                title="My Events"
                text="Track the approval status and attendance of events you created."
                action={null}
            />
            <div className="grid gap-4">
                {events.map((event) => (
                    <article
                        key={event.id}
                        className={`${cardClass} flex flex-wrap items-center gap-4 p-5`}
                    >
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-emerald-50 text-3xl">
                            {event.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="font-black">{event.title}</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {event.id} · {event.start} · {event.attendees} attendees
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
                    </article>
                ))}
                {events.length === 0 && (
                    <div className={`${cardClass} p-10 text-center text-slate-500`}>
                        You have not created any events yet.
                    </div>
                )}
            </div>
        </>
    );
}

function CreateEventPage({ venues, categories, onCreate, onSuggest }) {
    const [form, setForm] = useState({
        title: "",
        category: "Education",
        subcategory: "Seminar",
        start: "",
        end: "",
        venue: venues[0]?.name || "",
        address: venues[0]?.address || "",
        capacity: 100 as number | string,
        ticketTypes: [{ name: "General admission", price: "Free" }],
        organizer: "Logged-in User",
        description: "",
        emoji: "🎫",
    });
    const [suggestionType, setSuggestionType] = useState<SuggestionDraft["kind"] | null>(null);
    const [suggestion, setSuggestion] = useState({
        name: "",
        address: "",
        description: "",
        parent: "",
    });

    const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
    const selectedCategory = categories.find((item) => item.name === form.category);
    const updateTicketType = (index, key, value) =>
        setForm((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.map((ticket, ticketIndex) =>
                ticketIndex === index ? { ...ticket, [key]: value } : ticket
            ),
        }));
    const setSuggestionField = (key, value) => setSuggestion((prev) => ({ ...prev, [key]: value }));
    const selectedVenue = venues.find((venue) => venue.name === form.venue);
    const approvedVenues = venues.filter((venue) => venue.status === "Approved");

    function openSuggestion(type) {
        setSuggestionType(type);
        setSuggestion({
            name: "",
            address: "",
            description: "",
            parent: categories[0]?.name || "",
        });
    }

    function submitSuggestionForm(event) {
        event.preventDefault();
        onSuggest({ kind: suggestionType, ...suggestion });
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
                        start: new Date(form.start).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                        }),
                        end: new Date(form.end).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                        }),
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
                    <Field label="Organizer">
                        <input
                            value={form.organizer}
                            onChange={(e) => set("organizer", e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Category">
                        <select
                            value={form.category}
                            onChange={(e) => {
                                const nextCategory = categories.find((item) =>
                                    item.name === e.target.value
                                );
                                setForm((prev) => ({
                                    ...prev,
                                    category: e.target.value,
                                    subcategory: nextCategory?.children[0] || "",
                                }));
                            }}
                            className={inputClass}
                        >
                            {categories.map((item) => <option key={item.name}>{item.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Subcategory">
                        <select
                            value={form.subcategory}
                            onChange={(e) => set("subcategory", e.target.value)}
                            className={inputClass}
                            required
                        >
                            {selectedCategory?.children.map((child) => (
                                <option key={child}>{child}</option>
                            ))}
                        </select>
                    </Field>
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
                    <Field label="Venue">
                        <select
                            value={form.venue}
                            onChange={(e) => set("venue", e.target.value)}
                            className={inputClass}
                        >
                            {approvedVenues.map((venue) => (
                                <option key={venue.id}>{venue.name}</option>
                            ))}
                        </select>
                    </Field>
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
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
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
                                className={buttonSecondary}
                            >
                                + Add Ticket Type
                            </button>
                        </div>
                        {form.ticketTypes.map((ticket, index) => (
                            <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                                <input
                                    required
                                    aria-label={`Ticket type ${index + 1} name`}
                                    value={ticket.name}
                                    onChange={(event) =>
                                        updateTicketType(index, "name", event.target.value)}
                                    className={inputClass}
                                    placeholder="General admission"
                                />
                                <input
                                    required
                                    aria-label={`Ticket type ${index + 1} price`}
                                    value={ticket.price}
                                    onChange={(event) =>
                                        updateTicketType(index, "price", event.target.value)}
                                    className={inputClass}
                                    placeholder="Free or CZK 250"
                                />
                                <button
                                    type="button"
                                    disabled={form.ticketTypes.length === 1}
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            ticketTypes: prev.ticketTypes.filter((_, ticketIndex) =>
                                                ticketIndex !== index
                                            ),
                                        }))}
                                    className={buttonSecondary}
                                    aria-label={`Remove ticket type ${index + 1}`}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                    <Field label="Icon">
                        <input
                            value={form.emoji}
                            onChange={(e) => set("emoji", e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <div className="md:col-span-2">
                        <Field label="Description">
                            <textarea
                                required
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
                    <button
                        type="button"
                        onClick={() => openSuggestion("venue")}
                        className={buttonSecondary}
                    >
                        Suggest a New Venue
                    </button>
                    <button
                        type="button"
                        onClick={() => openSuggestion("category")}
                        className={buttonSecondary}
                    >
                        Suggest a New Category
                    </button>
                    <button
                        type="button"
                        onClick={() => openSuggestion("subcategory")}
                        className={buttonSecondary}
                    >
                        Suggest a Subcategory
                    </button>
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
                                    ? "Suggest a Category"
                                    : "Suggest a Subcategory"}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your suggestion will be sent to moderators for review.
                            </p>
                        </div>
                        {suggestionType === "subcategory" && (
                            <Field label="Parent Category">
                                <select
                                    required
                                    value={suggestion.parent}
                                    onChange={(event) =>
                                        setSuggestionField("parent", event.target.value)}
                                    className={inputClass}
                                >
                                    {categories.map((item) => (
                                        <option key={item.name}>{item.name}</option>
                                    ))}
                                </select>
                            </Field>
                        )}
                        <Field label={suggestionType === "venue" ? "Venue Name" : "Name"}>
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

function Field({ label, children }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
            {children}
        </label>
    );
}

function ModerationPage(
    { events, venues, setVenues, setEvents, suggestions, onReviewSuggestion, onApprove, flash },
) {
    const [editingVenue, setEditingVenue] = useState(null);
    const [venueDraft, setVenueDraft] = useState({ name: "", address: "", description: "" });
    const pendingEvents = events.filter((event) => event.status !== "Approved");

    function editVenue(venue) {
        setEditingVenue(venue);
        setVenueDraft({
            name: venue.name,
            address: venue.address,
            description: venue.description || "",
        });
    }

    function saveVenue(event) {
        event.preventDefault();
        const name = venueDraft.name.trim();
        const address = venueDraft.address.trim();
        if (!name || !address) return;
        setVenues((prev) =>
            prev.map((venue) =>
                venue.id === editingVenue.id
                    ? { ...venue, name, address, description: venueDraft.description.trim() }
                    : venue
            )
        );
        setEvents((prev) =>
            prev.map((item) =>
                item.venue === editingVenue.name ? { ...item, venue: name, address } : item
            )
        );
        setEditingVenue(null);
        flash("Venue updated.");
    }
    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="System Moderation"
                text="Review events, venues, and suggestions. Moderators can also manage categories and comments."
                action={null}
            />
            <div className="grid gap-6 xl:grid-cols-2">
                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Events Pending Approval</h2>
                    <div className="mt-4 space-y-3">
                        {pendingEvents.map((event) => (
                            <div key={event.id} className="rounded-2xl bg-slate-50 p-4">
                                <div className="flex gap-3">
                                    <span className="text-3xl">{event.emoji}</span>
                                    <div className="flex-1">
                                        <h3 className="font-black">{event.title}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {event.organizer} · {event.start}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() =>
                                            onApprove(event.id)}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            flash("Event returned to the organizer for revision.")}
                                        className={buttonSecondary}
                                    >
                                        Return for Revision
                                    </button>
                                </div>
                            </div>
                        ))}
                        {pendingEvents.length === 0 && (
                            <p className="mt-4 text-sm text-slate-500">
                                No events are waiting for approval.
                            </p>
                        )}
                    </div>
                </section>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Venues</h2>
                    <div className="mt-4 space-y-3">
                        {venues.map((venue) => (
                            <div key={venue.id} className="rounded-2xl bg-slate-50 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-black">{venue.name}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {venue.address}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                            venue.status === "Approved"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {venue.status}
                                    </span>
                                </div>
                                {venue.status !== "Approved" && (
                                    <button
                                        onClick={() => {
                                            setVenues((prev) =>
                                                prev.map((v) =>
                                                    v.id === venue.id
                                                        ? { ...v, status: "Approved" }
                                                        : v
                                                )
                                            );
                                            flash("Venue approved.");
                                        }}
                                        className={`${buttonPrimary} mt-4`}
                                    >
                                        Approve Venue
                                    </button>
                                )}
                                <button
                                    onClick={() => editVenue(venue)}
                                    className={`${buttonSecondary} mt-4`}
                                >
                                    Edit Venue
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
                <section className={`${cardClass} p-6 xl:col-span-2`}>
                    <h2 className="text-xl font-black">Suggestions for Review</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {suggestions.map((suggestion) => (
                            <div key={suggestion.id} className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-bold uppercase text-emerald-700">
                                    {suggestion.kind === "venue"
                                        ? "Venue"
                                        : suggestion.kind === "subcategory"
                                        ? "Subcategory"
                                        : "Category"}
                                </p>
                                <h3 className="mt-1 font-black">{suggestion.name}</h3>
                                {suggestion.parent && (
                                    <p className="text-sm text-slate-600">
                                        Under {suggestion.parent}
                                    </p>
                                )}
                                {suggestion.address && (
                                    <p className="text-sm text-slate-600">{suggestion.address}</p>
                                )}
                                {suggestion.description && (
                                    <p className="mt-2 text-sm text-slate-600">
                                        {suggestion.description}
                                    </p>
                                )}
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(suggestion, true)}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(suggestion, false)}
                                        className={buttonSecondary}
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                        {suggestions.length === 0 && (
                            <p className="text-sm text-slate-500">
                                No suggestions are waiting for review.
                            </p>
                        )}
                    </div>
                </section>
            </div>
            {editingVenue && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-venue-title"
                        onSubmit={saveVenue}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2 id="edit-venue-title" className="text-xl font-black">Edit Venue</h2>
                        <Field label="Venue Name">
                            <input
                                required
                                value={venueDraft.name}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        name: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Address">
                            <input
                                required
                                value={venueDraft.address}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        address: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Description">
                            <textarea
                                value={venueDraft.description}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))}
                                className={`${inputClass} min-h-24`}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingVenue(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>Save Venue</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

function CategoriesPage({ categories, setCategories, setEvents }) {
    const [openCategory, setOpenCategory] = useState<string | null>(null);
    const [editor, setEditor] = useState<CategoryEditor | null>(null);
    const [categoryName, setCategoryName] = useState("");

    const toggleCategory = (categoryName) => {
        setOpenCategory((prev) => (prev === categoryName ? null : categoryName));
    };

    function openEditor(mode, category, parent = "") {
        setEditor({ mode, category, parent });
        setCategoryName(mode === "edit-category" ? category : "");
    }

    function saveCategory(event) {
        event.preventDefault();
        const name = categoryName.trim();
        if (!name) return;

        if (editor.mode === "add-category") {
            if (categories.some((item) => item.name.toLowerCase() === name.toLowerCase())) return;
            setCategories((prev) => [...prev, { name, children: [] }]);
        } else if (editor.mode === "edit-category") {
            setCategories((prev) =>
                prev.map((item) => item.name === editor.category ? { ...item, name } : item)
            );
            setEvents((prev) =>
                prev.map((item) =>
                    item.category === editor.category ? { ...item, category: name } : item
                )
            );
            setOpenCategory(name);
        } else {
            setCategories((prev) =>
                prev.map((item) =>
                    item.name === editor.parent
                        ? item.children.some((child) => child.toLowerCase() === name.toLowerCase())
                            ? item
                            : { ...item, children: [...item.children, name] }
                        : item
                )
            );
            setOpenCategory(editor.parent);
        }
        setEditor(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="Event Categories"
                text="Manage event categories and their subcategories."
                action={
                    <button
                        onClick={() => openEditor("add-category", "")}
                        className={buttonPrimary}
                    >
                        + Add Category
                    </button>
                }
            />
            <div className="grid gap-5">
                {categories.map((category) => (
                    <section key={category.name} className={`${cardClass} overflow-hidden`}>
                        <button
                            onClick={() =>
                                toggleCategory(category.name)}
                            aria-expanded={openCategory === category.name}
                            className="flex w-full items-center justify-between px-6 py-5 text-left font-black"
                        >
                            {category.name}
                            <span aria-hidden="true">
                                {openCategory === category.name ? "−" : "+"}
                            </span>
                        </button>
                        {openCategory === category.name && (
                            <div className="border-t border-slate-200 px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                    {category.children.map((child) => (
                                        <span
                                            key={child}
                                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                                        >
                                            {child}
                                        </span>
                                    ))}
                                    {category.children.length === 0 && (
                                        <p className="text-sm text-slate-500">
                                            No subcategories yet.
                                        </p>
                                    )}
                                </div>
                                <div className="mt-5 flex flex-wrap gap-2">
                                    <button
                                        onClick={() =>
                                            openEditor("edit-category", category.name)}
                                        className={buttonSecondary}
                                    >
                                        Edit Category
                                    </button>
                                    <button
                                        onClick={() =>
                                            openEditor("add-subcategory", "", category.name)}
                                        className={buttonSecondary}
                                    >
                                        Add Subcategory
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                ))}
            </div>
            {editor && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-editor-title"
                        onSubmit={saveCategory}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2 id="category-editor-title" className="text-xl font-black">
                            {editor.mode === "add-category"
                                ? "Add Category"
                                : editor.mode === "edit-category"
                                ? "Edit Category"
                                : "Add Subcategory"}
                        </h2>
                        {editor.mode === "add-subcategory" && (
                            <p className="text-sm text-slate-600">
                                Parent category: {editor.parent}
                            </p>
                        )}
                        <Field
                            label={editor.mode === "add-subcategory"
                                ? "Subcategory Name"
                                : "Category Name"}
                        >
                            <input
                                autoFocus
                                required
                                value={categoryName}
                                onChange={(event) => setCategoryName(event.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditor(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>Save</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

function UsersPage({ users, setUsers, flash }) {
    const [showNewUserForm, setShowNewUserForm] = useState(false);
    const [newUser, setNewUser] = useState({ name: "", email: "", role: "Registered User" });

    function addUser(event) {
        event.preventDefault();
        const name = newUser.name.trim();
        const email = newUser.email.trim();
        if (!name || !email) return;
        if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
            flash("An account with that email already exists.");
            return;
        }
        setUsers((
            prev,
        ) => [...prev, { id: Date.now(), name, email, role: newUser.role, active: true }]);
        setNewUser({ name: "", email: "", role: "Registered User" });
        setShowNewUserForm(false);
        flash("User account created.");
    }

    return (
        <>
            <SectionHeading
                eyebrow="Administrator"
                title="User Management"
                text="Manage user access and account status. The Administrator role cannot be assigned here."
                action={
                    <button onClick={() => setShowNewUserForm(true)} className={buttonPrimary}>
                        + Add User
                    </button>
                }
            />
            {showNewUserForm && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="new-user-title"
                        onSubmit={addUser}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2 id="new-user-title" className="text-xl font-black">Add User</h2>
                        <Field label="Name">
                            <input
                                required
                                value={newUser.name}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, name: event.target.value }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Email">
                            <input
                                required
                                type="email"
                                value={newUser.email}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, email: event.target.value }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Role">
                            <select
                                value={newUser.role}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, role: event.target.value }))}
                                className={inputClass}
                            >
                                <option>Registered User</option>
                                <option>Moderator</option>
                            </select>
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowNewUserForm(false)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>Create User</button>
                        </div>
                    </form>
                </div>
            )}
            <div className={`${cardClass} overflow-hidden`}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-4">User</th>
                                <th className="px-5 py-4">Email</th>
                                <th className="px-5 py-4">Role</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-5 py-4 font-bold">{user.name}</td>
                                    <td className="px-5 py-4 text-slate-500">{user.email}</td>
                                    <td className="px-5 py-4">
                                        {user.role === "Administrator"
                                            ? (
                                                <span className="font-semibold">
                                                    Administrator (protected)
                                                </span>
                                            )
                                            : (
                                                <select
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        setUsers((prev) =>
                                                            prev.map((item) =>
                                                                item.id === user.id
                                                                    ? {
                                                                        ...item,
                                                                        role: e.target.value,
                                                                    }
                                                                    : item
                                                            )
                                                        )}
                                                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                                                >
                                                    <option>Registered User</option>
                                                    <option>Moderator</option>
                                                </select>
                                            )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                                user.active
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-rose-100 text-rose-700"
                                            }`}
                                        >
                                            {user.active ? "Active" : "Blocked"}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <button
                                            onClick={() => {
                                                setUsers((prev) =>
                                                    prev.map((u) =>
                                                        u.id === user.id
                                                            ? { ...u, active: !u.active }
                                                            : u
                                                    )
                                                );
                                                flash(
                                                    user.active
                                                        ? "User has been blocked."
                                                        : "User has been activated.",
                                                );
                                            }}
                                            className={buttonSecondary}
                                        >
                                            {user.active ? "Block" : "Activate"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
