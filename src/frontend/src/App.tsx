import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthPage } from "./components/AuthPage";
import { CategoriesPage, ModerationPage, UsersPage } from "./components/AdminPages";
import {
    CalendarPage,
    CreateEventPage,
    EventDetail,
    EventsPage,
    MobileNav,
    MyEventsPage,
    NavButton,
    ProfilePage,
    SuggestPage,
} from "./components/EventPages";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./components/ui";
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
    updateUserProfile,
    updateVenue,
} from "./services/api";
import { toEventRecord } from "./services/eventMapper";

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
} from "./types";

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
    const [profileBusy, setProfileBusy] = useState(false);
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
    }, []);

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
            const text =
                `${event.title} ${event.category} ${event.subcategory} ${event.venue} ${event.address} ${event.description}`
                    .toLowerCase();
            const matchesQuery = text.includes(query.toLowerCase());
            const matchesCategory = category === "All" || event.category === category;
            const allowedByStatus = event.status === "Approved" || canModerate;
            return matchesQuery && matchesCategory && allowedByStatus;
        });
    }, [displayEvents, query, category, canModerate]);

    function flash(message: string) {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }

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
        setEvents(
            publicData.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
        );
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
        if (canModerate && (page === "moderation" || page === "categories")) {
            refreshModerationData().catch((error: Error) => {
                flash(`Could not load moderation requests: ${error.message}`);
            });
        }
    }, [page, canModerate, refreshModerationData]);

    useEffect(() => {
        if (isUser && page === "suggest") {
            refreshMySuggestions().catch((error: Error) => {
                flash(`Could not load your pending suggestions: ${error.message}`);
            });
        }
    }, [page, isUser, refreshMySuggestions]);

    useEffect(() => {
        if (isAdmin && page === "users") {
            getUsers()
                .then(setUsers)
                .catch((error: Error) => flash(`Could not load users: ${error.message}`));
        }
    }, [page, isAdmin]);

    useEffect(() => {
        if (!isRegistered) return;
        getUsers()
            .then(setUsers)
            .catch(() => {
                // Other-user names remain unavailable if the backend restricts /api/users.
            });
    }, [isRegistered]);

    useEffect(() => {
        if (!selectedEventId) return;
        refreshEventFeedback(selectedEventId).catch((error: Error) => {
            flash(`Could not load event feedback: ${error.message}`);
        });
    }, [selectedEventId, refreshEventFeedback]);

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

    async function saveProfile(login: string, email: string) {
        if (!user) return;
        setProfileBusy(true);
        try {
            await updateUserProfile(user.id, { login, email });
            const updatedUser = await getCurrentUser(getSavedToken() ?? "");
            if (updatedUser) setUser(updatedUser);
            setUsers((prev) =>
                prev.map((item) =>
                    item.id === user.id ? { ...item, login, email } : item
                )
            );
            flash("Profile updated.");
        } catch (error) {
            flash(`Could not update profile: ${error instanceof Error ? error.message : "Request failed."}`);
        } finally {
            setProfileBusy(false);
        }
    }

    async function decideEventRequest(id: string, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = window.prompt("Enter a reason for rejecting this event request:");
            if (reason == null) return;
            rejectionReason = reason.trim();
            if (!rejectionReason) {
                flash("A rejection reason is required.");
                return;
            }
        }
        try {
            if (approved) await approveEventRequest(id);
            else await rejectEventRequest(id, rejectionReason);
            await refreshModerationData();
            flash(approved ? "Event approved." : "Event request rejected.");
        } catch (error) {
            flash(
                `Could not update event request: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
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

    async function reviewSuggestion(suggestion: Suggestion, approved: boolean) {
        let rejectionReason = "";
        if (!approved) {
            const reason = window.prompt("Enter a reason for rejecting this request:");
            if (reason == null) return;
            rejectionReason = reason.trim();
            if (!rejectionReason) {
                flash("A rejection reason is required.");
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
            await refreshModerationData();
            flash(approved ? "Request approved." : "Request rejected.");
        } catch (error) {
            flash(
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
            await refreshModerationData();
            flash("Venue updated.");
        } catch (error) {
            flash(
                `Could not update venue: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function createCategory(name: string, parentId: number | null) {
        try {
            await createCategoryRequest(name, parentId);
            await refreshModerationData();
            flash("Category request submitted for approval.");
        } catch (error) {
            flash(
                `Could not submit category: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function createAdminUser(details: {
        login: string;
        email: string;
        password: string;
        role: "USER" | "MODERATOR";
    }) {
        try {
            await createUserRequest(details);
            setUsers(await getUsers());
            flash("User account created.");
        } catch (error) {
            flash(
                `Could not create user: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function changeUserRole(target: UserRecord, nextRole: "USER" | "MODERATOR") {
        try {
            await setUserRole(target.id, nextRole);
            setUsers(await getUsers());
            flash("User role updated.");
        } catch (error) {
            flash(
                `Could not update user role: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function toggleUserActive(target: UserRecord) {
        try {
            await setUserActive(target.id, !target.active);
            setUsers(await getUsers());
            flash(target.active ? "User blocked." : "User activated.");
        } catch (error) {
            flash(
                `Could not update user status: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    function renderPage() {
        if (page === "login" || page === "register") {
            return (
                <AuthPage
                    mode={page}
                    busy={authBusy}
                    error={authError}
                    onModeChange={(mode) => {
                        setAuthError("");
                        navigate(mode);
                    }}
                    onSubmit={(credentials) => authenticate(page, credentials)}
                />
            );
        }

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
                    currentUserId={user?.id}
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

        if (page === "profile" && user) {
            return (
                <ProfilePage
                    user={user}
                    busy={profileBusy}
                    onSave={saveProfile}
                />
            );
        }

        if (page === "suggest" && isUser) {
            return (
                <SuggestPage
                    categories={categories}
                    requests={mySuggestions}
                    loading={mySuggestionsLoading}
                    error={mySuggestionsError}
                    onSubmit={(suggestion) => void submitSuggestion(suggestion)}
                />
            );
        }

        if (page === "my-events") {
            return (
                <MyEventsPage
                    events={events.filter((event) => event.owner === user?.id)}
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
                    onCreate={async (data: EventCreateData) => {
                        const categoryId = categoryIds[data.subcategory] ??
                            categoryIds[data.category];
                        const venue = venues.find((item) => item.name === data.venue);
                        if (!categoryId || !venue) {
                            flash("Choose an available category and venue.");
                            return;
                        }
                        try {
                            await createEventRequest(data, categoryId, venue.id);
                            flash("Event created and submitted for approval.");
                            navigate("events");
                        } catch (error) {
                            flash(
                                `Could not create event: ${
                                    error instanceof Error ? error.message : "Request failed."
                                }`,
                            );
                        }
                    }}
                />
            );
        }

        if (page === "moderation") {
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
        if (page === "categories") {
            return (
                <CategoriesPage
                    categories={categories}
                    categoryIds={categoryIds}
                    onCreateCategory={createCategory}
                />
            );
        }
        if (page === "users") {
            return (
                <UsersPage
                    users={users}
                    onCreateUser={createAdminUser}
                    onUpdateRole={changeUserRole}
                    onToggleActive={toggleUserActive}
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
                        {isUser && (
                            <NavButton
                                active={page === "suggest"}
                                onClick={() => navigate("suggest")}
                            >
                                Suggest
                            </NavButton>
                        )}
                        {isRegistered && (
                            <NavButton
                                active={page === "profile"}
                                onClick={() => navigate("profile")}
                            >
                                Profile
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
                        {user
                            ? (
                                <>
                                    <button
                                        onClick={() => navigate("profile")}
                                        className="text-sm font-semibold text-slate-600 hover:text-emerald-700"
                                    >
                                        {user.login} · {role}
                                    </button>
                                    <button onClick={signOut} className={buttonSecondary}>
                                        Sign out
                                    </button>
                                </>
                            )
                            : (
                                <>
                                    <button
                                        onClick={() => navigate("login")}
                                        className={buttonSecondary}
                                    >
                                        Sign in
                                    </button>
                                    <button
                                        onClick={() => navigate("register")}
                                        className={buttonPrimary}
                                    >
                                        Create account
                                    </button>
                                </>
                            )}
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
                            {isUser && (
                                <MobileNav onClick={() => navigate("suggest")}>Suggest</MobileNav>
                            )}
                            {isRegistered && (
                                <MobileNav onClick={() => navigate("profile")}>Profile</MobileNav>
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
                            {user
                                ? (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm font-semibold text-slate-600">
                                            {user.login} · {role}
                                        </span>
                                        <button onClick={signOut} className={buttonSecondary}>
                                            Sign out
                                        </button>
                                    </div>
                                )
                                : (
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => navigate("login")}
                                            className={buttonSecondary}
                                        >
                                            Sign in
                                        </button>
                                        <button
                                            onClick={() => navigate("register")}
                                            className={buttonPrimary}
                                        >
                                            Register
                                        </button>
                                    </div>
                                )}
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
                                    for this ticket.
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
                    <p>Event management information system</p>
                </div>
            </footer>
        </div>
    );
}
