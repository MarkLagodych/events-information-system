import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthPage } from "./components/AuthPage.tsx";
import { ModerationPage, UsersPage } from "./components/AdminPages.tsx";
import {
    CalendarPage,
    CreateEventPage,
    EventDetail,
    EventsPage,
    MyEventsPage,
    SuggestPage,
} from "./components/EventPages.tsx";
import { AppHeader, RegistrationModal } from "./components/AppChrome.tsx";
import "./App.css";
import {
    approveCategoryRequest,
    approveEventRequest,
    approveVenueRequest,
    authenticate as authenticateWithApi,
    clearSavedToken,
    createCategoryRequest,
    createEvent as createEventRequest,
    createUser as createUserRequest,
    createVenueRequest,
    deleteComment,
    getCurrentUser,
    getEventFeedback,
    getEventRegistrations,
    getMyRegistrations,
    getMySuggestionRequests,
    getSavedToken,
    getUsers,
    loadModerationQueue,
    loadPublicData,
    registerForEvent as sendEventRegistration,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    setUserActive,
    setUserRole,
    submitEventComment,
    submitEventRating,
    updateVenue,
} from "./services/api.ts";
import { toEventRecord } from "./services/eventMapper.ts";

import type {
    AuthenticatedUser,
    CategoryRecord,
    EventCreateData,
    EventRecord,
    PendingSuggestion,
    Suggestion,
    SuggestionDraft,
    UserRecord,
    VenueRecord,
} from "./types.ts";

interface NoticeBannerProps {
    notice: string;
}

function NoticeBanner({ notice }: NoticeBannerProps) {
    if (!notice) return null;

    return (
        <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl">
            🔔 {notice}
        </div>
    );
}

function AppFooter() {
    return (
        <footer className="mt-10 border-t border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                <p>Event management information system</p>
            </div>
        </footer>
    );
}

interface AuthSectionProps {
    mode: "login" | "register";
    busy: boolean;
    error: string;
    onClearError: () => void;
    onNavigate: (nextPage: string) => void;
    onAuthenticate: (
        mode: "login" | "register",
        credentials: { email: string; login: string; password: string },
    ) => Promise<void>;
}

function AuthSection({
    mode,
    busy,
    error,
    onClearError,
    onNavigate,
    onAuthenticate,
}: AuthSectionProps) {
    return (
        <AuthPage
            mode={mode}
            busy={busy}
            error={error}
            onModeChange={(nextMode) => {
                onClearError();
                onNavigate(nextMode);
            }}
            onSubmit={(credentials) => onAuthenticate(mode, credentials)}
        />
    );
}

interface EventDetailSectionProps {
    event: EventRecord;
    registered: boolean;
    inCalendar: boolean;
    currentTime: number;
    canModerate: boolean;
    currentUserId?: string; // UUID
    onBack: () => void;
    onRegister: (event: EventRecord) => void;
    onCalendar: (eventId: string) => void;
    onSubmitReview: (eventId: string, rating: number, comment: string) => Promise<void>;
    onRemoveReview: (eventId: string, reviewId: string) => Promise<void>;
}

function EventDetailSection({
    event,
    registered,
    inCalendar,
    currentTime,
    canModerate,
    currentUserId,
    onBack,
    onRegister,
    onCalendar,
    onSubmitReview,
    onRemoveReview,
}: EventDetailSectionProps) {
    return (
        <EventDetail
            event={event}
            registered={registered}
            inCalendar={inCalendar}
            currentTime={currentTime}
            onBack={onBack}
            onRegister={() => onRegister(event)}
            onCalendar={() => onCalendar(event.id)}
            canModerate={canModerate}
            currentUserId={currentUserId}
            onSubmitReview={(rating, comment) => onSubmitReview(event.id, rating, comment)}
            onRemoveReview={(reviewId) => onRemoveReview(event.id, reviewId)}
        />
    );
}

interface CreateEventSectionProps {
    venues: VenueRecord[];
    categories: CategoryRecord[];
    categoryIds: Record<string, number>;
    onSuggest: (suggestion: SuggestionDraft) => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onNavigate: (nextPage: string) => void;
    onFlash: (message: string) => void;
}

function CreateEventSection({
    venues,
    categories,
    categoryIds,
    onSuggest,
    onEventsUpdated,
    onNavigate,
    onFlash,
}: CreateEventSectionProps) {
    async function handleCreate(data: EventCreateData) {
        const categoryId = categoryIds[data.subcategory] ?? categoryIds[data.category];
        const venue = venues.find((item) => item.name === data.venue);
        if (!categoryId || !venue) {
            onFlash("Choose an available category and venue.");
            return;
        }
        try {
            await createEventRequest(data, categoryId, venue.id);
            const publicData = await loadPublicData();
            const categoriesById = new Map(
                publicData.categories.map((item) => [item.id, item]),
            );
            const venuesById = new Map(
                publicData.venues.map((item) => [item.id, item]),
            );
            onEventsUpdated(
                publicData.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
            );
            onFlash("Event created and submitted for approval.");
            onNavigate("events");
        } catch (error) {
            onFlash(
                `Could not create event: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    return (
        <CreateEventPage
            venues={venues}
            categories={categories}
            onSuggest={onSuggest}
            onCreate={handleCreate}
        />
    );
}

interface ModerationSectionProps {
    pendingEvents: EventRecord[];
    venues: VenueRecord[];
    suggestions: Suggestion[];
    onRefreshModerationData: () => Promise<void>;
    onFlash: (message: string) => void;
}

function ModerationSection({
    pendingEvents,
    venues,
    suggestions,
    onRefreshModerationData,
    onFlash,
}: ModerationSectionProps) {
    async function decideEventRequest(id: string, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = window.prompt("Enter a reason for rejecting this event request:");
            if (reason == null) return;
            rejectionReason = reason.trim();
            if (!rejectionReason) {
                onFlash("A rejection reason is required.");
                return;
            }
        }
        try {
            if (approved) await approveEventRequest(id);
            else await rejectEventRequest(id, rejectionReason);
            await onRefreshModerationData();
            onFlash(approved ? "Event approved." : "Event request rejected.");
        } catch (error) {
            onFlash(
                `Could not update event request: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function reviewSuggestion(suggestion: Suggestion, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = window.prompt("Enter a reason for rejecting this request:");
            if (reason == null) return;
            rejectionReason = reason.trim();
            if (!rejectionReason) {
                onFlash("A rejection reason is required.");
                return;
            }
        }
        try {
            if (suggestion.requestType === "venue") {
                if (approved) await approveVenueRequest(suggestion.requestId);
                else await rejectVenueRequest(suggestion.requestId, rejectionReason);
            } else if (approved) {
                await approveCategoryRequest(suggestion.requestId);
            } else {
                await rejectCategoryRequest(suggestion.requestId, rejectionReason);
            }
            await onRefreshModerationData();
            onFlash(approved ? "Request approved." : "Request rejected.");
        } catch (error) {
            onFlash(
                `Could not update request: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function saveVenue(
        venue: VenueRecord,
        changes: Pick<VenueRecord, "name" | "address" | "description">,
    ) {
        try {
            await updateVenue(venue.id, changes);
            await onRefreshModerationData();
            onFlash("Venue updated.");
        } catch (error) {
            onFlash(
                `Could not update venue: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    return (
        <ModerationPage
            events={pendingEvents}
            venues={venues}
            suggestions={suggestions}
            onReviewSuggestion={reviewSuggestion}
            onApproveEvent={(id) => void decideEventRequest(id, true)}
            onRejectEvent={(id) => void decideEventRequest(id, false)}
            onUpdateVenue={saveVenue}
        />
    );
}

interface UsersSectionProps {
    users: UserRecord[];
    onUsersUpdated: (users: UserRecord[]) => void;
    onFlash: (message: string) => void;
}

function UsersSection({ users, onUsersUpdated, onFlash }: UsersSectionProps) {
    async function createAdminUser(details: {
        login: string;
        email: string;
        password: string;
        role: "USER" | "MODERATOR";
    }) {
        try {
            await createUserRequest(details);
            onUsersUpdated(await getUsers());
            onFlash("User account created.");
        } catch (error) {
            onFlash(
                `Could not create user: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function changeUserRole(target: UserRecord, nextRole: "USER" | "MODERATOR") {
        try {
            await setUserRole(target.id, nextRole);
            onUsersUpdated(await getUsers());
            onFlash("User role updated.");
        } catch (error) {
            onFlash(
                `Could not update user role: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            onUsersUpdated(await getUsers());
            onFlash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            onFlash(
                `Could not update user status: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    return (
        <UsersPage
            users={users}
            onCreateUser={createAdminUser}
            onUpdateRole={changeUserRole}
            onToggleActive={toggleUserActive}
        />
    );
}

interface AppContentProps {
    page: string;
    user: AuthenticatedUser | null;
    isRegistered: boolean;
    canModerate: boolean;
    authBusy: boolean;
    authError: string;
    events: EventRecord[];
    visibleEvents: EventRecord[];
    selectedEvent?: EventRecord;
    eventsLoading: boolean;
    eventsError: string;
    venues: VenueRecord[];
    users: UserRecord[];
    categories: CategoryRecord[];
    categoryIds: Record<string, number>;
    pendingEvents: EventRecord[];
    suggestions: Suggestion[];
    mySuggestions: PendingSuggestion[];
    mySuggestionsLoading: boolean;
    mySuggestionsError: string;
    query: string;
    category: string;
    registeredIds: string[];
    calendarIds: string[];
    currentTime: number;
    onClearAuthError: () => void;
    onNavigate: (nextPage: string) => void;
    onAuthenticate: (
        mode: "login" | "register",
        credentials: { email: string; login: string; password: string },
    ) => Promise<void>;
    onSelectEvent: (eventId: string | null) => void;
    onRegisterForEvent: (event: EventRecord) => void;
    onToggleCalendar: (eventId: string) => void;
    onSubmitReview: (eventId: string, rating: number, comment: string) => Promise<void>;
    onRemoveReview: (eventId: string, reviewId: string) => Promise<void>;
    onSubmitSuggestion: (suggestion: SuggestionDraft) => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onRefreshModerationData: () => Promise<void>;
    onUsersUpdated: (users: UserRecord[]) => void;
    onQueryChange: (query: string) => void;
    onCategoryChange: (category: string) => void;
    onFlash: (message: string) => void;
}

function AppContent({
    page,
    user,
    isRegistered,
    canModerate,
    authBusy,
    authError,
    events,
    visibleEvents,
    selectedEvent,
    eventsLoading,
    eventsError,
    venues,
    users,
    categories,
    categoryIds,
    pendingEvents,
    suggestions,
    mySuggestions,
    mySuggestionsLoading,
    mySuggestionsError,
    query,
    category,
    registeredIds,
    calendarIds,
    currentTime,
    onClearAuthError,
    onNavigate,
    onAuthenticate,
    onSelectEvent,
    onRegisterForEvent,
    onToggleCalendar,
    onSubmitReview,
    onRemoveReview,
    onSubmitSuggestion,
    onEventsUpdated,
    onRefreshModerationData,
    onUsersUpdated,
    onQueryChange,
    onCategoryChange,
    onFlash,
}: AppContentProps) {
    if (page === "login" || page === "register") {
        return (
            <AuthSection
                mode={page}
                busy={authBusy}
                error={authError}
                onClearError={onClearAuthError}
                onNavigate={onNavigate}
                onAuthenticate={onAuthenticate}
            />
        );
    }

    if (selectedEvent) {
        return (
            <EventDetailSection
                event={selectedEvent}
                registered={registeredIds.includes(selectedEvent.id)}
                inCalendar={calendarIds.includes(selectedEvent.id)}
                currentTime={currentTime}
                canModerate={canModerate}
                currentUserId={user?.id}
                onBack={() => onSelectEvent(null)}
                onRegister={onRegisterForEvent}
                onCalendar={onToggleCalendar}
                onSubmitReview={onSubmitReview}
                onRemoveReview={onRemoveReview}
            />
        );
    }

    if (page === "calendar") {
        return (
            <CalendarPage
                events={events.filter((event) => calendarIds.includes(event.id))}
                onOpen={onSelectEvent}
            />
        );
    }

    if (page === "suggest" && isRegistered) {
        return (
            <SuggestPage
                categories={categories}
                requests={mySuggestions}
                loading={mySuggestionsLoading}
                error={mySuggestionsError}
                onSubmit={(suggestion) => void onSubmitSuggestion(suggestion)}
            />
        );
    }

    if (page === "my-events") {
        return (
            <MyEventsPage
                events={events.filter((event) => event.owner === user?.id)}
                onOpen={onSelectEvent}
            />
        );
    }

    if (page === "create") {
        return (
            <CreateEventSection
                venues={venues}
                categories={categories}
                categoryIds={categoryIds}
                onSuggest={onSubmitSuggestion}
                onEventsUpdated={onEventsUpdated}
                onNavigate={onNavigate}
                onFlash={onFlash}
            />
        );
    }

    if (page === "moderation") {
        return (
            <ModerationSection
                pendingEvents={pendingEvents}
                venues={venues}
                suggestions={suggestions}
                onRefreshModerationData={onRefreshModerationData}
                onFlash={onFlash}
            />
        );
    }

    if (page === "users") {
        return (
            <UsersSection
                users={users}
                onUsersUpdated={onUsersUpdated}
                onFlash={onFlash}
            />
        );
    }

    return (
        <EventsPage
            events={visibleEvents}
            categories={categories}
            loading={eventsLoading}
            error={eventsError}
            query={query}
            setQuery={onQueryChange}
            category={category}
            setCategory={onCategoryChange}
            onOpen={onSelectEvent}
            onRegister={onRegisterForEvent}
            registeredIds={registeredIds}
        />
    );
}

export function App() {
    const [page, setPage] = useState("events");
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [events, setEvents] = useState<EventRecord[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [venues, setVenues] = useState<VenueRecord[]>([]);
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [categories, setCategories] = useState<CategoryRecord[]>([]);
    const [categoryIds, setCategoryIds] = useState<Record<string, number>>({});
    const [pendingEvents, setPendingEvents] = useState<EventRecord[]>([]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [mySuggestions, setMySuggestions] = useState<PendingSuggestion[]>([]);
    const [mySuggestionsLoading, setMySuggestionsLoading] = useState(false);
    const [mySuggestionsError, setMySuggestionsError] = useState("");
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState<string[]>([]);
    const [registrationEventId, setRegistrationEventId] = useState<string | null>(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const [notice, setNotice] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    const flash = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }, []);

    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());
        updateTime();
        const interval = window.setInterval(updateTime, 60_000);
        return () => window.clearInterval(interval);
    }, []);

    useEffect(() => {
        let mounted = true;
        loadPublicData()
            .then(
                (
                    { categories: backendCategories, venues: backendVenues, events: backendEvents },
                ) => {
                    if (!mounted) return;
                    const categoriesById = new Map(
                        backendCategories.map((item) => [item.id, item]),
                    );
                    const venuesById = new Map(
                        backendVenues.map((item) => [item.id, item]),
                    );
                    setCategoryIds(
                        Object.fromEntries(backendCategories.map((item) => [item.name, item.id])),
                    );
                    setCategories(
                        backendCategories
                            .filter((item) => item.parentId == null)
                            .map((parent) => ({
                                name: parent.name,
                                children: backendCategories
                                    .filter((child) => child.parentId === parent.id)
                                    .map((child) => child.name),
                            })),
                    );
                    setVenues(
                        backendVenues.map((venue) => ({
                            ...venue,
                            status: venue.status.charAt(0) + venue.status.slice(1).toLowerCase(),
                        })),
                    );
                    setEvents(
                        backendEvents.map((event) =>
                            toEventRecord(event, categoriesById, venuesById)
                        ),
                    );
                },
            )
            .catch((error: Error) => {
                if (mounted) {
                    setEventsError(error.message);
                    flash(`Could not load events and event data: ${error.message}`);
                }
            })
            .finally(() => {
                if (mounted) setEventsLoading(false);
            });

        const savedToken = getSavedToken();
        if (savedToken) {
            getCurrentUser(savedToken)
                .then((currentUser) => {
                    if (mounted && currentUser) {
                        setUser(currentUser);
                        void loadMyRegistrations(savedToken).catch((error: Error) => {
                            if (mounted) {
                                flash(`Could not load your registrations: ${error.message}`);
                            }
                        });
                    }
                })
                .catch((error: Error) => {
                    clearSavedToken();
                    if (mounted) {
                        flash(`Your saved session could not be restored: ${error.message}`);
                    }
                });
        }

        return () => {
            mounted = false;
        };
    }, [flash]);

    const role = user?.role ?? "Unregistered";
    const isRegistered = role !== "Unregistered";
    const isUser = role === "USER";
    const canModerate = role === "MODERATOR" || role === "ADMIN";
    const isAdmin = role === "ADMIN";
    const displayEvents = useMemo(
        () =>
            events.map((event) => {
                if (user && event.owner === user.id) {
                    return { ...event, organizer: user.login };
                }
                const organizer = users.find((item) => item.id === event.owner)?.login;
                return organizer ? { ...event, organizer } : event;
            }),
        [events, user, users],
    );
    const selectedEvent = displayEvents.find((event) => event.id === selectedEventId);
    const registrationEvent = events.find((event) => event.id === registrationEventId);
    const selectedTicket = registrationEvent?.ticketTypes.find((ticket) =>
        ticket.name === selectedTicketType
    );
    const paymentRequired = selectedTicket != null && selectedTicket.price.toLowerCase() !== "free";

    const visibleEvents = useMemo(() => {
        return displayEvents.filter((event) => {
            const text = `${event.title} ${event.category} ${
                event.subcategory ?? ""
            } ${event.venue} ${event.address} ${event.description}`
                .toLowerCase();
            const matchesQuery = text.includes(query.toLowerCase());
            const matchesCategory = category === "All" || event.category === category;
            const allowedByStatus = event.status === "Approved" || canModerate;
            return matchesQuery && matchesCategory && allowedByStatus;
        });
    }, [displayEvents, query, category, canModerate]);

    const refreshModerationData = useCallback(async () => {
        const [queue, publicData] = await Promise.all([loadModerationQueue(), loadPublicData()]);
        const categoriesById = new Map(
            publicData.categories.map((item) => [item.id, item]),
        );
        const venuesById = new Map(publicData.venues.map((item) => [item.id, item]));
        const categoryNames = new Map(publicData.categories.map((item) => [item.id, item.name]));
        setCategoryIds(
            Object.fromEntries(publicData.categories.map((item) => [item.name, item.id])),
        );
        setCategories(
            publicData.categories
                .filter((item) => item.parentId == null)
                .map((parent) => ({
                    name: parent.name,
                    children: publicData.categories
                        .filter((child) => child.parentId === parent.id)
                        .map((child) => child.name),
                })),
        );
        setVenues(publicData.venues.map((venue) => ({
            ...venue,
            status: venue.status.charAt(0) + venue.status.slice(1).toLowerCase(),
        })));
        setEvents((previousEvents) => {
            const attendeesById = new Map(
                previousEvents.map((event) => [event.id, event.attendees]),
            );
            return publicData.events.map((event) => ({
                ...toEventRecord(event, categoriesById, venuesById),
                attendees: attendeesById.get(String(event.id)) ?? 0,
            }));
        });
        setPendingEvents(
            queue.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
        );
        setSuggestions([
            ...queue.venues.map((venue) => ({
                id: `venue-${venue.id}`,
                requestId: venue.id,
                requestType: "venue" as const,
                kind: "venue" as const,
                name: venue.name,
                address: venue.address,
                description: venue.description,
            })),
            ...queue.categories.map((item) => ({
                id: `category-${item.id}`,
                requestId: item.id,
                requestType: "category" as const,
                kind: item.parentId == null ? "category" as const : "subcategory" as const,
                name: item.name,
                parent: item.parentId == null ? undefined : categoryNames.get(item.parentId),
            })),
        ]);
    }, []);

    const refreshMySuggestions = useCallback(async () => {
        setMySuggestionsLoading(true);
        setMySuggestionsError("");
        try {
            const requests = await getMySuggestionRequests();
            const categoryNameById = new Map<number, string>();
            Object.entries(categoryIds).forEach(([name, id]) => {
                categoryNameById.set(id, name);
            });
            setMySuggestions([
                ...requests.venues.map((venue) => ({
                    id: `venue-${venue.id}`,
                    kind: "venue" as const,
                    name: venue.name,
                    address: venue.address,
                    status: venue.status.charAt(0) + venue.status.slice(1).toLowerCase(),
                })),
                ...requests.categories.map((item) => ({
                    id: `category-${item.id}`,
                    kind: item.parentId == null ? "category" as const : "subcategory" as const,
                    name: item.name,
                    parent: item.parentId == null
                        ? undefined
                        : categoryNameById.get(item.parentId) ?? "Parent category",
                    status: item.status.charAt(0) + item.status.slice(1).toLowerCase(),
                })),
            ]);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Request failed.";
            setMySuggestionsError(message);
            throw error;
        } finally {
            setMySuggestionsLoading(false);
        }
    }, [categoryIds]);

    const refreshEventFeedback = useCallback(async (eventId: string) => {
        const { comments, reviews } = await getEventFeedback(eventId);
        const userNameById = new Map(users.map((item) => [item.id, item.login]));
        const feedback = [
            ...reviews.map((review) => ({
                id: `review-${review.id}`,
                authorId: review.authorId,
                author: review.authorId === user?.id
                    ? user?.login ?? "You"
                    : userNameById.get(review.authorId) ?? "Attendee",
                rating: review.rating,
                comment: "",
                commentId: null,
            })),
            ...comments.map((comment) => ({
                id: `comment-${comment.id}`,
                authorId: comment.authorId,
                author: comment.authorId === user?.id
                    ? user?.login ?? "You"
                    : userNameById.get(comment.authorId) ?? "Attendee",
                rating: null,
                comment: comment.body,
                commentId: comment.id,
            })),
        ];
        const ratings = feedback.flatMap((item) => item.rating == null ? [] : [item.rating]);
        setEvents((prev) =>
            prev.map((event) =>
                event.id === eventId
                    ? {
                        ...event,
                        reviews: feedback,
                        rating: ratings.length
                            ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
                            : null,
                    }
                    : event
            )
        );
    }, [user?.id, user?.login, users]);

    useEffect(() => {
        if (canModerate && page === "moderation") {
            refreshModerationData().catch((error: Error) => {
                flash(`Could not load moderation requests: ${error.message}`);
            });
        }
    }, [page, canModerate, refreshModerationData, flash]);

    useEffect(() => {
        if (isRegistered && page === "suggest") {
            refreshMySuggestions().catch((error: Error) => {
                flash(`Could not load your pending suggestions: ${error.message}`);
            });
        }
    }, [page, isRegistered, refreshMySuggestions, flash]);

    useEffect(() => {
        if (isAdmin && page === "users") {
            getUsers()
                .then(setUsers)
                .catch((error: Error) => flash(`Could not load users: ${error.message}`));
        }
    }, [page, isAdmin, flash]);

    useEffect(() => {
        if (!isRegistered || events.length === 0) return;
        void refreshEventAttendees(events.map((event) => event.id)).catch((error: Error) => {
            flash(`Could not load attendee counts: ${error.message}`);
        });
    }, [isRegistered, canModerate, events.length, page]);

    useEffect(() => {
        if (!selectedEventId) return;
        refreshEventFeedback(selectedEventId).catch((error: Error) => {
            flash(`Could not load event feedback: ${error.message}`);
        });
    }, [selectedEventId, refreshEventFeedback, flash]);

    function navigate(nextPage: string) {
        setPage(nextPage);
        setSelectedEventId(null);
        setMobileMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function authenticate(
        mode: "login" | "register",
        credentials: { email: string; login: string; password: string },
    ) {
        setAuthBusy(true);
        setAuthError("");
        try {
            const session = await authenticateWithApi(mode, credentials);
            setUser(session.user);
            void loadMyRegistrations(session.token).catch((error: Error) => {
                flash(`Could not load your registrations: ${error.message}`);
            });
            navigate("events");
            flash(mode === "login" ? "Signed in successfully." : "Account created successfully.");
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : "Authentication failed.");
        } finally {
            setAuthBusy(false);
        }
    }

    function signOut() {
        clearSavedToken();
        setUser(null);
        navigate("events");
        flash("Signed out.");
    }

    async function loadMyRegistrations(token: string) {
        const ids = await getMyRegistrations(token);
        setRegisteredIds(ids);
        setCalendarIds(ids);
    }

    async function refreshEventAttendees(eventIds: string[]) {
        const counts = await Promise.all(
            eventIds.map(async (eventId) => {
                try {
                    const registrations = await getEventRegistrations(eventId);
                    return [eventId, registrations.length] as const;
                } catch {
                    return [eventId, null] as const;
                }
            }),
        );
        setEvents((prev) =>
            prev.map((event) => {
                const count = counts.find(([eventId]) => eventId === event.id)?.[1];
                return count == null ? event : { ...event, attendees: count };
            })
        );
    }

    function registerForEvent(event: EventRecord) {
        if (!isRegistered) {
            return flash("Sign in to register for an event.");
        }
        if (registeredIds.includes(event.id)) return;
        if (event.capacity != null && event.attendees >= event.capacity) {
            return flash("This event has reached its capacity.");
        }
        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
        setPaymentConfirmed(false);
    }

    async function confirmRegistration() {
        if (!registrationEvent || (paymentRequired && !paymentConfirmed)) return;
        if (!selectedTicket?.id) {
            flash("This event has no selectable ticket type.");
            return;
        }
        if (
            registrationEvent.capacity != null &&
            registrationEvent.attendees >= registrationEvent.capacity
        ) {
            setRegistrationEventId(null);
            flash("This event has reached its capacity.");
            return;
        }
        try {
            await sendEventRegistration(registrationEvent.id, selectedTicket.id);
        } catch (error) {
            flash(
                `Could not register for event: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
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
        void refreshEventAttendees([registrationEvent.id]).catch((error: Error) => {
            flash(
                `Registration saved, but attendee count could not be refreshed: ${error.message}`,
            );
        });
        setRegistrationEventId(null);
        flash("Registration confirmed. The event was added to your calendar.");
    }

    async function submitEventReview(eventId: string, rating: number, comment: string) {
        if (!registeredIds.includes(eventId)) return;
        const event = events.find((item) => item.id === eventId);
        if (!event || new Date(event.end).getTime() >= currentTime) return;
        try {
            await Promise.all([
                submitEventComment(eventId, comment),
                submitEventRating(eventId, rating),
            ]);
            await refreshEventFeedback(eventId);
            flash("Your rating and comment have been posted.");
        } catch (error) {
            try {
                await refreshEventFeedback(eventId);
            } catch (refreshError) {
                flash(
                    `Could not save your review or refresh feedback: ${
                        refreshError instanceof Error ? refreshError.message : "Request failed."
                    }`,
                );
                return;
            }
            flash(
                `Could not save your review: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function removeEventReview(eventId: string, reviewId: string) {
        const commentId = events
            .find((item) => item.id === eventId)
            ?.reviews.find((review) => review.id === reviewId)?.commentId;
        if (commentId == null) return;
        try {
            await deleteComment(commentId);
            await refreshEventFeedback(eventId);
            flash("Comment removed.");
        } catch (error) {
            flash(
                `Could not remove comment: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    function toggleCalendar(id: string) {
        if (!isRegistered) return flash("Your personal calendar is available to registered users.");
        setCalendarIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }

    async function submitSuggestion(suggestion: SuggestionDraft) {
        try {
            if (suggestion.kind === "venue") {
                await createVenueRequest({
                    name: suggestion.name.trim(),
                    address: suggestion.address?.trim() ?? "",
                    description: suggestion.description?.trim() ?? "",
                });
            } else {
                const parentId = suggestion.kind === "subcategory"
                    ? categoryIds[suggestion.parent ?? ""]
                    : null;
                if (suggestion.kind === "subcategory" && parentId == null) {
                    throw new Error("Choose an existing parent category.");
                }
                await createCategoryRequest(suggestion.name.trim(), parentId ?? null);
            }
            flash("Request submitted for moderator review.");
            if (isUser) {
                void refreshMySuggestions().catch((error: Error) => {
                    flash(
                        `Request submitted, but your pending list could not be refreshed: ${error.message}`,
                    );
                });
            }
        } catch (error) {
            flash(
                `Could not submit request: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <NoticeBanner notice={notice} />

            <AppHeader
                page={page}
                user={user}
                role={role}
                isRegistered={isRegistered}
                canModerate={canModerate}
                isAdmin={isAdmin}
                mobileMenu={mobileMenu}
                onNavigate={navigate}
                onToggleMobileMenu={() => setMobileMenu((value) => !value)}
                onSignOut={signOut}
            />

            <RegistrationModal
                event={registrationEvent ?? null}
                ticketType={selectedTicketType}
                paymentConfirmed={paymentConfirmed}
                paymentRequired={paymentRequired}
                selectedTicket={selectedTicket}
                onTicketTypeChange={setSelectedTicketType}
                onPaymentConfirmedChange={setPaymentConfirmed}
                onCancel={() => setRegistrationEventId(null)}
                onConfirm={confirmRegistration}
            />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <AppContent
                    page={page}
                    user={user}
                    isRegistered={isRegistered}
                    canModerate={canModerate}
                    authBusy={authBusy}
                    authError={authError}
                    events={events}
                    visibleEvents={visibleEvents}
                    selectedEvent={selectedEvent}
                    eventsLoading={eventsLoading}
                    eventsError={eventsError}
                    venues={venues}
                    users={users}
                    categories={categories}
                    categoryIds={categoryIds}
                    pendingEvents={pendingEvents}
                    suggestions={suggestions}
                    mySuggestions={mySuggestions}
                    mySuggestionsLoading={mySuggestionsLoading}
                    mySuggestionsError={mySuggestionsError}
                    query={query}
                    category={category}
                    registeredIds={registeredIds}
                    calendarIds={calendarIds}
                    currentTime={currentTime}
                    onClearAuthError={() => setAuthError("")}
                    onNavigate={navigate}
                    onAuthenticate={authenticate}
                    onSelectEvent={setSelectedEventId}
                    onRegisterForEvent={registerForEvent}
                    onToggleCalendar={toggleCalendar}
                    onSubmitReview={submitEventReview}
                    onRemoveReview={removeEventReview}
                    onSubmitSuggestion={submitSuggestion}
                    onEventsUpdated={setEvents}
                    onRefreshModerationData={refreshModerationData}
                    onUsersUpdated={setUsers}
                    onQueryChange={setQuery}
                    onCategoryChange={setCategory}
                    onFlash={flash}
                />
            </main>

            <AppFooter />
        </div>
    );
}
