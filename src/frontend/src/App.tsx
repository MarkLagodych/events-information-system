import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthPage } from "./components/AuthPage.tsx";
import { ModerationPage, UsersPage } from "./components/AdminPages.tsx";
import { PaymentPage } from "./components/PaymentPage.tsx";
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
    cancelEventRegistration,
    clearSavedToken,
    confirmEventRegistrationPayment,
    createCategoryRequest,
    createEvent as createEventRequest,
    createUser as createUserRequest,
    createVenueRequest,
    deleteComment,
    deleteEvent,
    getAllEventRegistrations,
    getCurrentUser,
    getEventFeedback,
    getEventRegistrationCount,
    getMyEventRequests,
    getMyRegistrations,
    getMySuggestionRequests,
    getSavedToken,
    getUserLogin,
    getUsers,
    loadModerationQueue,
    loadPublicData,
    logout,
    registerForEvent as sendEventRegistration,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    setUserActive,
    setUserRole,
    submitEventComment,
    submitEventRating,
    updateComment,
    updateEvent,
    updateEventReview,
    updateUserProfile,
    updateVenue,
} from "./services/api.ts";
import { toEventRecord } from "./services/eventMapper.ts";
import {
    categoryAndDescendantIds,
    categoryPath,
    flattenCategories,
} from "./services/category.ts";

import type {
    AuthenticatedUser,
    BackendEventRegistration,
    CategoryRecord,
    EventCreateData,
    EventRecord,
    PendingSuggestion,
    Suggestion,
    SuggestionDraft,
    UserRecord,
    VenueRecord,
} from "./types.ts";

type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;
type ModerationQueueResponse = Awaited<ReturnType<typeof loadModerationQueue>>;
type MySuggestionRequestsResponse = Awaited<ReturnType<typeof getMySuggestionRequests>>;
type EventFeedbackResponse = Awaited<ReturnType<typeof getEventFeedback>>;

function formatStatus(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
}

async function resolveUserLogins(
    userIds: Iterable<string>,
): Promise<Map<string, string>> {
    const logins = new Map<string, string>();

    await Promise.all(
        [...new Set(userIds)].map(async (userId) => {
            const login = await getUserLogin(userId).catch(() => null);
            if (login) logins.set(userId, login);
        }),
    );

    return logins;
}

function mapCatalogData(publicData: PublicDataResponse) {
    const categoriesById = new Map(
        publicData.categories.map((item) => [item.id, item]),
    );
    const venuesById = new Map(
        publicData.venues.map((item) => [item.id, item]),
    );
    const categoryRecords = publicData.categories.map((item) => ({
        id: item.id,
        name: item.name,
        parent: item.parentId,
        children: publicData.categories
            .filter((candidate) => candidate.parentId === item.id)
            .map((candidate) => candidate.id),
    }));
    const categoryRecordsById = new Map(
        categoryRecords.map((item) => [item.id, item]),
    );
    const categoryNames = new Map(
        categoryRecords.map((item) => [
            item.id,
            categoryPath(item, categoryRecordsById),
        ]),
    );
    const categoryIds = Object.fromEntries(
        categoryRecords.map((item) => [categoryNames.get(item.id) ?? item.name, item.id]),
    );
    const categories = flattenCategories(categoryRecords);

    const venues: VenueRecord[] = publicData.venues.map((venue) => ({
        ...venue,
        status: formatStatus(venue.status),
    }));

    const events: EventRecord[] = publicData.events.map((event) =>
        toEventRecord(event, categoriesById, venuesById)
    );

    return {
        categoriesById,
        venuesById,
        categoryNames,
        categoryIds,
        categories,
        venues,
        events,
    };
}

function mapModerationSuggestions(
    queue: ModerationQueueResponse,
    categoryNames: Map<number, string>,
): Suggestion[] {
    return [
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
            kind: item.parentId == null ? ("category" as const) : ("subcategory" as const),
            name: item.name,
            parent: item.parentId == null ? undefined : categoryNames.get(item.parentId),
        })),
    ];
}

function mapMySuggestions(
    requests: MySuggestionRequestsResponse,
    categoryIds: Record<string, number>,
): PendingSuggestion[] {
    const categoryNameById = new Map<number, string>();
    Object.entries(categoryIds).forEach(([name, id]) => {
        categoryNameById.set(id, name);
    });

    return [
        ...requests.venues.map((venue) => ({
            id: `venue-${venue.id}`,
            kind: "venue" as const,
            name: venue.name,
            address: venue.address,
            status: formatStatus(venue.status),
            rejectionReason: venue.rejectionReason?.trim() || null,
        })),
        ...requests.categories.map((item) => ({
            id: `category-${item.id}`,
            kind: item.parentId == null ? ("category" as const) : ("subcategory" as const),
            name: item.name,
            parent: item.parentId == null
                ? undefined
                : categoryNameById.get(item.parentId) ?? "Parent category",
            status: formatStatus(item.status),
            rejectionReason: item.rejectionReason?.trim() || null,
        })),
    ];
}

function mapEventFeedback(
    { comments, reviews }: EventFeedbackResponse,
    user: AuthenticatedUser | null,
    loginById: Map<string, string>,
) {
    const resolveAuthor = (authorId: string) =>
        authorId === user?.id ? user.login : loginById.get(authorId) ?? "Attendee";

    const feedback = [
        ...reviews.map((review) => ({
            id: `review-${review.id}`,
            reviewId: review.id,
            authorId: review.authorId,
            author: resolveAuthor(review.authorId),
            rating: review.rating,
            comment: "",
            commentId: null,
        })),
        ...comments.map((comment) => ({
            id: `comment-${comment.id}`,
            authorId: comment.authorId,
            author: resolveAuthor(comment.authorId),
            rating: null,
            comment: comment.body,
            commentId: comment.id,
        })),
    ];

    const ratings = feedback.flatMap((item) => (item.rating == null ? [] : [item.rating]));
    const rating = ratings.length
        ? ratings.reduce((total, value) => total + value, 0) / ratings.length
        : null;

    return { feedback, rating };
}

function resolveDisplayEvents(
    events: EventRecord[],
    user: AuthenticatedUser | null,
    users: UserRecord[],
): EventRecord[] {
    return events.map((event) => {
        if (user && event.owner === user.id) {
            return { ...event, organizer: user.login };
        }
        const organizer = users.find((item) => item.id === event.owner)?.login;
        return organizer ? { ...event, organizer } : event;
    });
}

function filterVisibleEvents(
    displayEvents: EventRecord[],
    query: string,
    category: CategoryRecord | null,
    categories: CategoryRecord[],
    canModerate: boolean,
): EventRecord[] {
    const normalizedQuery = query.toLowerCase();
    const matchingCategoryIds = category == null
        ? null
        : categoryAndDescendantIds(category, categories);
    return displayEvents.filter((event) => {
        const text =
            `${event.title} ${event.category} ${event.venue} ${event.address} ${event.description}`
                .toLowerCase();
        const matchesQuery = text.includes(normalizedQuery);
        const matchesCategory = matchingCategoryIds == null
            || matchingCategoryIds.has(event.categoryId);
        const allowedByStatus = event.status === "Approved" || canModerate;
        return matchesQuery && matchesCategory && allowedByStatus;
    });
}

function useNotice() {
    const [notice, setNotice] = useState("");

    const flash = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }, []);

    return { notice, flash };
}

function useCurrentTime() {
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());
        updateTime();
        const interval = window.setInterval(updateTime, 60_000);
        return () => window.clearInterval(interval);
    }, []);

    return currentTime;
}

function useAuthSession(
    flash: (message: string) => void,
    onNavigate: (nextPage: string) => void,
) {
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState<string[]>([]);
    const [registrationIds, setRegistrationIds] = useState<Record<string, number>>({});
    const [pendingPaymentIds, setPendingPaymentIds] = useState<string[]>([]);

    function clearAuthState() {
        clearSavedToken();
        setUser(null);
        setRegisteredIds([]);
        setCalendarIds([]);
        setRegistrationIds({});
        setPendingPaymentIds([]);
    }

    const loadMyRegistrations = useCallback(async (token: string) => {
        const [registrations, publicData] = await Promise.all([
            getMyRegistrations(token),
            loadPublicData(),
        ]);
        const paidEventFeeIds = new Set(
            publicData.events.flatMap((event) =>
                event.advancePaymentRequired
                    ? event.fees
                        .filter((fee) => fee.price > 0)
                        .map((fee) => fee.id)
                    : []
            ),
        );
        const pendingIds = registrations
            .filter((registration) =>
                registration.eventFeeId != null &&
                registration.paymentConfirmedAt == null &&
                paidEventFeeIds.has(registration.eventFeeId)
            )
            .map((registration) => registration.eventId);
        const ids = registrations
            .filter((registration) => !pendingIds.includes(registration.eventId))
            .map((registration) => registration.eventId);
        const idsByEvent = Object.fromEntries(
            registrations.map((registration) => [
                registration.eventId,
                registration.registrationId,
            ]),
        );
        setRegisteredIds(ids);
        setCalendarIds(ids);
        setRegistrationIds(idsByEvent);
        setPendingPaymentIds(pendingIds);
    }, []);

    useEffect(() => {
        let mounted = true;
        const savedToken = getSavedToken();
        if (savedToken) {
            getCurrentUser(savedToken)
                .then((currentUser) => {
                    if (mounted && currentUser) {
                        setUser(currentUser);
                        void loadMyRegistrations(savedToken).catch((error: Error) => {
                            if (mounted) {
                                if (/401|unauthorized/i.test(error.message)) {
                                    clearAuthState();
                                }
                                flash(`Could not load your registrations: ${error.message}`);
                            }
                        });
                    }
                })
                .catch((error: Error) => {
                    clearSavedToken();
                    setUser(null);
                    setRegisteredIds([]);
                    setCalendarIds([]);
                    setRegistrationIds({});
                    setPendingPaymentIds([]);
                    if (mounted) {
                        flash(`Your saved session could not be restored: ${error.message}`);
                    }
                });
        }

        return () => {
            mounted = false;
        };
    }, [flash, loadMyRegistrations]);

    const role = user?.role ?? "Unregistered";
    const isRegistered = role !== "Unregistered";
    const isUser = role === "USER";
    const canModerate = role === "MODERATOR" || role === "ADMIN";
    const isAdmin = role === "ADMIN";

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
                if (/401|unauthorized/i.test(error.message)) {
                    clearAuthState();
                }
                flash(`Could not load your registrations: ${error.message}`);
            });
            onNavigate("events");
            flash(mode === "login" ? "Signed in successfully." : "Account created successfully.");
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : "Authentication failed.");
        } finally {
            setAuthBusy(false);
        }
    }

    async function signOut() {
        try {
            await logout();
        } catch {
            clearSavedToken();
        }
        setUser(null);
        setRegisteredIds([]);
        setCalendarIds([]);
        setRegistrationIds({});
        setPendingPaymentIds([]);
        onNavigate("events");
        flash("Signed out.");
    }

    return {
        user,
        role,
        isRegistered,
        isUser,
        canModerate,
        isAdmin,
        authBusy,
        authError,
        setAuthError,
        registeredIds,
        setRegisteredIds,
        calendarIds,
        setCalendarIds,
        registrationIds,
        setRegistrationIds,
        pendingPaymentIds,
        setPendingPaymentIds,
        authenticate,
        signOut,
    };
}

function useAdminUsers(isAdmin: boolean, page: string, flash: (message: string) => void) {
    const [users, setUsers] = useState<UserRecord[]>([]);

    useEffect(() => {
        if (isAdmin && page === "users") {
            getUsers()
                .then(setUsers)
                .catch((error: Error) => flash(`Could not load users: ${error.message}`));
        }
    }, [page, isAdmin, flash]);

    return { users, setUsers };
}

interface UseCatalogDataParams {
    flash: (message: string) => void;
    isRegistered: boolean;
    canModerate: boolean;
    page: string;
    selectedEventId: string | null;
    user: AuthenticatedUser | null;
    registeredIds: string[];
    currentTime: number;
}

function useCatalogData({
    flash,
    isRegistered,
    canModerate,
    page,
    selectedEventId,
    user,
    registeredIds,
    currentTime,
}: UseCatalogDataParams) {
    const [events, setEvents] = useState<EventRecord[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [venues, setVenues] = useState<VenueRecord[]>([]);
    const [categories, setCategories] = useState<CategoryRecord[]>([]);
    const [categoryIds, setCategoryIds] = useState<Record<string, number>>({});

    const applyPublicCatalog = useCallback(
        (publicData: PublicDataResponse, preserveAttendees = false) => {
            const mapped = mapCatalogData(publicData);
            setCategoryIds(mapped.categoryIds);
            setCategories(mapped.categories);
            setVenues(mapped.venues);

            if (preserveAttendees) {
                setEvents((previousEvents) => {
                    const attendeesById = new Map(
                        previousEvents.map((event) => [event.id, event.attendees]),
                    );
                    return mapped.events.map((event) => ({
                        ...event,
                        attendees: attendeesById.get(event.id) ?? 0,
                    }));
                });
            } else {
                setEvents(mapped.events);
            }

            void resolveUserLogins(
                mapped.events.flatMap((event) => event.owner ? [event.owner] : []),
            ).then((loginById) => {
                setEvents((previousEvents) =>
                    previousEvents.map((event) =>
                        event.owner
                            ? {
                                ...event,
                                organizer: loginById.get(event.owner) ?? event.organizer,
                            }
                            : event
                    )
                );
            });

            return mapped;
        },
        [],
    );

    useEffect(() => {
        let mounted = true;
        loadPublicData()
            .then((publicData) => {
                if (!mounted) return;
                applyPublicCatalog(publicData);
            })
            .catch((error: Error) => {
                if (mounted) {
                    setEventsError(error.message);
                    flash(`Could not load events and event data: ${error.message}`);
                }
            })
            .finally(() => {
                if (mounted) setEventsLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [flash, applyPublicCatalog]);

    const refreshEventAttendees = useCallback(async (eventIds: string[]) => {
        const counts = await Promise.all(
            eventIds.map(async (eventId) => {
                try {
                    const count = await getEventRegistrationCount(eventId);
                    return [eventId, count] as const;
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
    }, []);

    useEffect(() => {
        if (events.length === 0) return;
        void refreshEventAttendees(events.map((event) => event.id)).catch((error: Error) => {
            flash(`Could not load attendee counts: ${error.message}`);
        });
    }, [isRegistered, canModerate, events.length, page]);

    const refreshEventFeedback = useCallback(
        async (eventId: string) => {
            const response = await getEventFeedback(eventId);
            const loginById = await resolveUserLogins([
                ...response.comments.map((comment) => comment.authorId),
                ...response.reviews.map((review) => review.authorId),
            ]);
            const { feedback, rating } = mapEventFeedback(
                response,
                user,
                loginById,
            );
            setEvents((prev) =>
                prev.map((event) =>
                    event.id === eventId ? { ...event, reviews: feedback, rating } : event
                )
            );
        },
        [user],
    );

    useEffect(() => {
        if (!selectedEventId) return;
        refreshEventFeedback(selectedEventId).catch((error: Error) => {
            flash(`Could not load event feedback: ${error.message}`);
        });
    }, [selectedEventId, refreshEventFeedback, flash]);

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

    async function editEventComment(commentId: number, body: string) {
        try {
            await updateComment(commentId, body);
            if (selectedEventId) await refreshEventFeedback(selectedEventId);
            flash("Comment updated.");
        } catch (error) {
            flash(
                `Could not update comment: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    async function editEventReview(reviewId: number, rating: number) {
        try {
            await updateEventReview(reviewId, rating);
            if (selectedEventId) await refreshEventFeedback(selectedEventId);
            flash("Rating updated.");
        } catch (error) {
            flash(
                `Could not update rating: ${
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

    return {
        events,
        setEvents,
        eventsLoading,
        eventsError,
        venues,
        categories,
        categoryIds,
        applyPublicCatalog,
        refreshEventAttendees,
        currentTime,
        submitEventReview,
        removeEventReview,
        editEventComment,
        editEventReview,
    };
}

interface UseEventRegistrationParams {
    events: EventRecord[];
    isRegistered: boolean;
    registeredIds: string[];
    registrationIds: Record<string, number>;
    pendingPaymentIds: string[];
    setRegisteredIds: React.Dispatch<React.SetStateAction<string[]>>;
    setCalendarIds: React.Dispatch<React.SetStateAction<string[]>>;
    setRegistrationIds: React.Dispatch<React.SetStateAction<Record<string, number>>>;
    setPendingPaymentIds: React.Dispatch<React.SetStateAction<string[]>>;
    setEvents: React.Dispatch<React.SetStateAction<EventRecord[]>>;
    refreshEventAttendees: (eventIds: string[]) => Promise<void>;
    currentTime: number;
    flash: (message: string) => void;
}

function useEventRegistration({
    events,
    isRegistered,
    registeredIds,
    registrationIds,
    pendingPaymentIds,
    setRegisteredIds,
    setCalendarIds,
    setRegistrationIds,
    setPendingPaymentIds,
    setEvents,
    refreshEventAttendees,
    currentTime,
    flash,
}: UseEventRegistrationParams) {
    const [registrationEventId, setRegistrationEventId] = useState<string | null>(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");

    const registrationEvent = events.find((event) => event.id === registrationEventId);
    const selectedTicket = registrationEvent?.ticketTypes.find(
        (ticket) => ticket.name === selectedTicketType,
    );
    const paymentRequired = registrationEvent?.advancePaymentRequired === true &&
        selectedTicket != null &&
        selectedTicket.price.trim().toLowerCase() !== "free";

    function registerForEvent(event: EventRecord) {
        if (!isRegistered) {
            return flash("Sign in to register for an event.");
        }
        if (registeredIds.includes(event.id)) {
            return cancelRegistration(event.id);
        }
        if (pendingPaymentIds.includes(event.id)) {
            return flash("Payment pending. You can register after the administrator confirms it.");
        }
        if (new Date(event.start).getTime() <= currentTime) {
            return flash("Registration is closed for this event.");
        }
        if (event.capacity != null && event.attendees >= event.capacity) {
            return flash("This event has reached its capacity.");
        }
        setRegistrationEventId(event.id);
        setSelectedTicketType(event.ticketTypes[0]?.name || "");
    }

    async function cancelRegistration(eventId: string) {
        const registrationId = registrationIds[eventId];
        if (!registrationId) return;
        try {
            await cancelEventRegistration(registrationId);
        } catch (error) {
            flash(
                `Could not unregister from event: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
            return;
        }
        setRegisteredIds((prev) => prev.filter((id) => id !== eventId));
        setCalendarIds((prev) => prev.filter((id) => id !== eventId));
        setRegistrationIds((prev) => {
            const next = { ...prev };
            delete next[eventId];
            return next;
        });
        setEvents((prev) =>
            prev.map((event) =>
                event.id === eventId
                    ? { ...event, attendees: Math.max(0, event.attendees - 1) }
                    : event
            )
        );
        flash("Registration cancelled. The event was removed from your calendar.");
    }

    async function confirmRegistration() {
        if (!registrationEvent) return;
        if (registrationEvent.ticketTypes.length > 0 && !selectedTicket?.id) {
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
            const registrationId = await sendEventRegistration(
                registrationEvent.id,
                selectedTicket?.id ?? null,
            );
            if (registrationId == null) {
                throw new Error("The backend did not return a registration ID.");
            }
            setRegistrationIds((prev) => ({
                ...prev,
                [registrationEvent.id]: registrationId,
            }));
        } catch (error) {
            flash(
                `Could not register for event: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
            return;
        }
        if (paymentRequired) {
            setPendingPaymentIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
        } else {
            setRegisteredIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
            setCalendarIds((prev) =>
                prev.includes(registrationEvent.id) ? prev : [...prev, registrationEvent.id]
            );
        }
        if (!paymentRequired) {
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
        }
        setRegistrationEventId(null);
        flash(
            paymentRequired
                ? "Payment pending. The event will be added after administrator approval."
                : "Registration confirmed. The event was added to your calendar.",
        );
    }

    return {
        registrationEvent,
        selectedTicketType,
        setSelectedTicketType,
        paymentRequired,
        selectedTicket,
        registerForEvent,
        confirmRegistration,
        cancelRegistration: () => setRegistrationEventId(null),
    };
}

interface UseModerationAndSuggestionsParams {
    canModerate: boolean;
    isRegistered: boolean;
    isUser: boolean;
    page: string;
    categoryIds: Record<string, number>;
    applyPublicCatalog: (
        publicData: PublicDataResponse,
        preserveAttendees?: boolean,
    ) => ReturnType<typeof mapCatalogData>;
    flash: (message: string) => void;
}

function useModerationAndSuggestions({
    canModerate,
    isRegistered,
    isUser,
    page,
    categoryIds,
    applyPublicCatalog,
    flash,
}: UseModerationAndSuggestionsParams) {
    const [pendingEvents, setPendingEvents] = useState<EventRecord[]>([]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [mySuggestions, setMySuggestions] = useState<PendingSuggestion[]>([]);
    const [mySuggestionsLoading, setMySuggestionsLoading] = useState(false);
    const [mySuggestionsError, setMySuggestionsError] = useState("");
    const [myEventRequests, setMyEventRequests] = useState<EventRecord[]>([]);

    const refreshModerationData = useCallback(async () => {
        const [queue, publicData] = await Promise.all([loadModerationQueue(), loadPublicData()]);
        const { categoriesById, venuesById, categoryNames } = applyPublicCatalog(
            publicData,
            true,
        );
        setPendingEvents(
            queue.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
        );
        setSuggestions(mapModerationSuggestions(queue, categoryNames));
    }, [applyPublicCatalog]);

    const refreshMySuggestions = useCallback(async () => {
        setMySuggestionsLoading(true);
        setMySuggestionsError("");
        try {
            const requests = await getMySuggestionRequests();
            setMySuggestions(mapMySuggestions(requests, categoryIds));
        } catch (error) {
            const message = error instanceof Error ? error.message : "Request failed.";
            setMySuggestionsError(message);
            throw error;
        } finally {
            setMySuggestionsLoading(false);
        }
    }, [categoryIds]);

    const refreshMyEventRequests = useCallback(async () => {
        const [requests, publicData] = await Promise.all([
            getMyEventRequests(),
            loadPublicData(),
        ]);
        const categoriesById = new Map(
            publicData.categories.map((item) => [item.id, item]),
        );
        const venuesById = new Map(
            publicData.venues.map((item) => [item.id, item]),
        );
        setMyEventRequests(
            requests.map((request) => ({
                ...toEventRecord(request, categoriesById, venuesById),
                rejectionReason: request.rejectionReason,
            })),
        );
    }, []);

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
        if (isRegistered && page === "my-events") {
            refreshMyEventRequests().catch((error: Error) => {
                flash(`Could not load your event requests: ${error.message}`);
            });
        }
    }, [page, isRegistered, refreshMyEventRequests, flash]);

    async function submitSuggestion(suggestion: SuggestionDraft) {
        try {
            if (suggestion.kind === "venue") {
                await createVenueRequest({
                    name: suggestion.name.trim(),
                    address: suggestion.address?.trim() ?? "",
                    description: suggestion.description?.trim() ?? "",
                });
            } else {
                const parentId = suggestion.kind === "subcategory" ? suggestion.parentId : null;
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

    return {
        pendingEvents,
        suggestions,
        mySuggestions,
        mySuggestionsLoading,
        mySuggestionsError,
        myEventRequests,
        refreshModerationData,
        refreshMyEventRequests,
        submitSuggestion,
    };
}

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
    paymentPending: boolean;
    currentTime: number;
    canModerate: boolean;
    currentUserId?: string; // UUID
    onBack: () => void;
    onRegister: (event: EventRecord) => void;
    onSubmitReview: (eventId: string, rating: number, comment: string) => Promise<void>;
    onRemoveReview: (eventId: string, reviewId: string) => Promise<void>;
    onEditComment: (commentId: number, body: string) => Promise<void>;
    onEditReview: (reviewId: number, rating: number) => Promise<void>;
}

function EventDetailSection({
    event,
    registered,
    paymentPending,
    currentTime,
    canModerate,
    currentUserId,
    onBack,
    onRegister,
    onSubmitReview,
    onRemoveReview,
    onEditComment,
    onEditReview,
}: EventDetailSectionProps) {
    return (
        <EventDetail
            event={event}
            registered={registered}
            paymentPending={paymentPending}
            currentTime={currentTime}
            onBack={onBack}
            onRegister={() => onRegister(event)}
            canModerate={canModerate}
            currentUserId={currentUserId}
            onSubmitReview={(rating, comment) => onSubmitReview(event.id, rating, comment)}
            onRemoveReview={(reviewId) => onRemoveReview(event.id, reviewId)}
            onEditComment={onEditComment}
            onEditReview={onEditReview}
        />
    );
}

interface CreateEventSectionProps {
    venues: VenueRecord[];
    categories: CategoryRecord[];
    onSuggest: (suggestion: SuggestionDraft) => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onNavigate: (nextPage: string) => void;
    onFlash: (message: string) => void;
}

function CreateEventSection({
    venues,
    categories,
    onSuggest,
    onEventsUpdated,
    onNavigate,
    onFlash,
}: CreateEventSectionProps) {
    async function handleCreate(data: EventCreateData) {
        const categoryId = data.category?.id;
        const venueId = data.venueId;
        const venue = venues.find((item) => item.id === venueId);
        if (!categoryId || !venueId || !venue) {
            onFlash("Choose an available category and venue.");
            return;
        }
        try {
            await createEventRequest(data, categoryId, venueId);
            const publicData = await loadPublicData();
            onEventsUpdated(mapCatalogData(publicData).events);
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

interface PaymentsSectionProps {
    events: EventRecord[];
    onFlash: (message: string) => void;
}

function PaymentsSection({ events, onFlash }: PaymentsSectionProps) {
    const [registrations, setRegistrations] = useState<BackendEventRegistration[]>([]);
    const [paidFeeIds, setPaidFeeIds] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState(true);

    const refreshPayments = useCallback(async () => {
        setLoading(true);
        try {
            const [items, publicData] = await Promise.all([
                getAllEventRegistrations(),
                loadPublicData(),
            ]);
            setRegistrations(items);
            setPaidFeeIds(
                new Set(
                    publicData.events.flatMap((event) =>
                        event.advancePaymentRequired
                            ? event.fees
                                .filter((fee) => fee.price > 0)
                                .map((fee) => fee.id)
                            : []
                    ),
                ),
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshPayments().catch((error: Error) => {
            onFlash(`Could not load payments: ${error.message}`);
        });
    }, [refreshPayments, onFlash]);

    async function confirmPayment(registrationId: number) {
        try {
            await confirmEventRegistrationPayment(registrationId);
            await refreshPayments();
            onFlash("Payment confirmed.");
        } catch (error) {
            onFlash(
                `Could not confirm payment: ${
                    error instanceof Error ? error.message : "Request failed."
                }`,
            );
        }
    }

    return (
        <PaymentPage
            registrations={registrations}
            loading={loading}
            events={events}
            paidFeeIds={paidFeeIds}
            onConfirmPayment={(registrationId) => void confirmPayment(registrationId)}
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

    async function changeUserProfile(target: UserRecord, email: string, login: string) {
        try {
            await updateUserProfile(target.id, { email, login });
            onUsersUpdated(await getUsers());
            onFlash("User profile updated.");
        } catch (error) {
            onFlash(
                `Could not update user profile: ${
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
            onUpdateProfile={changeUserProfile}
            onToggleActive={toggleUserActive}
        />
    );
}

interface AppContentProps {
    page: string;
    user: AuthenticatedUser | null;
    isRegistered: boolean;
    canModerate: boolean;
    isAdmin: boolean;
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
    pendingEvents: EventRecord[];
    suggestions: Suggestion[];
    mySuggestions: PendingSuggestion[];
    mySuggestionsLoading: boolean;
    mySuggestionsError: string;
    myEventRequests: EventRecord[];
    query: string;
    category: CategoryRecord | null;
    registeredIds: string[];
    pendingPaymentIds: string[];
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
    onSubmitReview: (eventId: string, rating: number, comment: string) => Promise<void>;
    onRemoveReview: (eventId: string, reviewId: string) => Promise<void>;
    onEditComment: (commentId: number, body: string) => Promise<void>;
    onEditReview: (reviewId: number, rating: number) => Promise<void>;
    onSubmitSuggestion: (suggestion: SuggestionDraft) => Promise<void>;
    onEventsUpdated: (events: EventRecord[]) => void;
    onRefreshMyEvents: () => Promise<void>;
    onRefreshModerationData: () => Promise<void>;
    onUsersUpdated: (users: UserRecord[]) => void;
    onQueryChange: (query: string) => void;
    onCategoryChange: (category: CategoryRecord | null) => void;
    onFlash: (message: string) => void;
}

function AppContent({
    page,
    user,
    isRegistered,
    canModerate,
    isAdmin,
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
    pendingEvents,
    suggestions,
    mySuggestions,
    mySuggestionsLoading,
    mySuggestionsError,
    myEventRequests,
    query,
    category,
    registeredIds,
    pendingPaymentIds,
    calendarIds,
    currentTime,
    onClearAuthError,
    onNavigate,
    onAuthenticate,
    onSelectEvent,
    onRegisterForEvent,
    onSubmitReview,
    onRemoveReview,
    onEditComment,
    onEditReview,
    onSubmitSuggestion,
    onEventsUpdated,
    onRefreshMyEvents,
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
                paymentPending={pendingPaymentIds.includes(selectedEvent.id)}
                currentTime={currentTime}
                canModerate={canModerate}
                currentUserId={user?.id}
                onBack={() => onSelectEvent(null)}
                onRegister={onRegisterForEvent}
                onSubmitReview={onSubmitReview}
                onRemoveReview={onRemoveReview}
                onEditComment={onEditComment}
                onEditReview={onEditReview}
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
                events={events.filter((event) =>
                    event.owner === user?.id &&
                    !myEventRequests.some((request) =>
                        request.id === event.id && request.status === "Pending"
                    )
                )}
                requests={myEventRequests}
                venues={venues}
                categories={categories}
                onOpen={onSelectEvent}
                onEdit={(event) => {
                    void updateEvent(event.id, {
                        title: event.title,
                        description: event.description,
                        startsAt: event.start,
                        endsAt: event.end,
                        capacity: event.capacity ?? undefined,
                        removeCapacity: undefined,
                        advancePaymentRequired: event.advancePaymentRequired,
                        fees: event.ticketTypes.map((ticket) => {
                            const normalizedPrice = ticket.price
                                .replace(/,/g, ".")
                                .replace(/[^0-9.]/g, "");
                            return { name: ticket.name, price: Number(normalizedPrice) };
                        }),
                        categoryId: event.categoryId,
                        venueId: event.venueId,
                    })
                        .then(() =>
                            Promise.all([
                                onRefreshMyEvents(),
                                loadPublicData().then((publicData) => {
                                    onEventsUpdated(mapCatalogData(publicData).events);
                                }),
                            ])
                        )
                        .then(() => onFlash("Event updated."))
                        .catch((error: Error) =>
                            onFlash(`Could not update event: ${error.message}`)
                        );
                }}
                onDelete={(event) => {
                    if (!window.confirm(`Delete "${event.title}"?`)) return;
                    void deleteEvent(event.id)
                        .then(() => onRefreshMyEvents())
                        .then(async () => {
                            const publicData = await loadPublicData();
                            onEventsUpdated(mapCatalogData(publicData).events);
                        })
                        .then(() => onFlash("Event deleted."))
                        .catch((error: Error) =>
                            onFlash(`Could not delete event: ${error.message}`)
                        );
                }}
            />
        );
    }

    if (page === "create") {
        return (
            <CreateEventSection
                venues={venues}
                categories={categories}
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

    if (page === "payments" && isAdmin) {
        return <PaymentsSection events={events} onFlash={onFlash} />;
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
            pendingPaymentIds={pendingPaymentIds}
            currentTime={currentTime}
        />
    );
}

export function App() {
    const [page, setPage] = useState("events");
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<CategoryRecord | null>(null);
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [mobileMenu, setMobileMenu] = useState(false);

    const { notice, flash } = useNotice();
    const currentTime = useCurrentTime();

    const navigate = useCallback((nextPage: string) => {
        setPage(nextPage);
        setSelectedEventId(null);
        setMobileMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const auth = useAuthSession(flash, navigate);
    const { users, setUsers } = useAdminUsers(auth.isAdmin, page, flash);
    const catalog = useCatalogData({
        flash,
        isRegistered: auth.isRegistered,
        canModerate: auth.canModerate,
        page,
        selectedEventId,
        user: auth.user,
        registeredIds: auth.registeredIds,
        currentTime,
    });
    const registration = useEventRegistration({
        events: catalog.events,
        isRegistered: auth.isRegistered,
        registeredIds: auth.registeredIds,
        registrationIds: auth.registrationIds,
        pendingPaymentIds: auth.pendingPaymentIds,
        setRegisteredIds: auth.setRegisteredIds,
        setCalendarIds: auth.setCalendarIds,
        setRegistrationIds: auth.setRegistrationIds,
        setPendingPaymentIds: auth.setPendingPaymentIds,
        setEvents: catalog.setEvents,
        refreshEventAttendees: catalog.refreshEventAttendees,
        currentTime,
        flash,
    });
    const moderation = useModerationAndSuggestions({
        canModerate: auth.canModerate,
        isRegistered: auth.isRegistered,
        isUser: auth.isUser,
        page,
        categoryIds: catalog.categoryIds,
        applyPublicCatalog: catalog.applyPublicCatalog,
        flash,
    });

    const displayEvents = useMemo(
        () => resolveDisplayEvents(catalog.events, auth.user, users),
        [catalog.events, auth.user, users],
    );
    const selectedEvent = displayEvents.find((event) => event.id === selectedEventId);
    const visibleEvents = useMemo(
        () => filterVisibleEvents(
            displayEvents,
            query,
            category,
            catalog.categories,
            auth.canModerate,
        ),
        [displayEvents, query, category, catalog.categories, auth.canModerate],
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <NoticeBanner notice={notice} />

            <AppHeader
                page={page}
                user={auth.user}
                role={auth.role}
                isRegistered={auth.isRegistered}
                canModerate={auth.canModerate}
                isAdmin={auth.isAdmin}
                mobileMenu={mobileMenu}
                onNavigate={navigate}
                onToggleMobileMenu={() => setMobileMenu((value) => !value)}
                onSignOut={auth.signOut}
            />

            <RegistrationModal
                event={registration.registrationEvent ?? null}
                ticketType={registration.selectedTicketType}
                onTicketTypeChange={registration.setSelectedTicketType}
                onCancel={registration.cancelRegistration}
                onConfirm={registration.confirmRegistration}
            />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <AppContent
                    page={page}
                    user={auth.user}
                    isRegistered={auth.isRegistered}
                    canModerate={auth.canModerate}
                    isAdmin={auth.isAdmin}
                    authBusy={auth.authBusy}
                    authError={auth.authError}
                    events={catalog.events}
                    visibleEvents={visibleEvents}
                    selectedEvent={selectedEvent}
                    eventsLoading={catalog.eventsLoading}
                    eventsError={catalog.eventsError}
                    venues={catalog.venues}
                    users={users}
                    categories={catalog.categories}
                    pendingEvents={moderation.pendingEvents}
                    suggestions={moderation.suggestions}
                    mySuggestions={moderation.mySuggestions}
                    mySuggestionsLoading={moderation.mySuggestionsLoading}
                    mySuggestionsError={moderation.mySuggestionsError}
                    myEventRequests={moderation.myEventRequests}
                    query={query}
                    category={category}
                    registeredIds={auth.registeredIds}
                    pendingPaymentIds={auth.pendingPaymentIds}
                    calendarIds={auth.calendarIds}
                    currentTime={currentTime}
                    onClearAuthError={() => auth.setAuthError("")}
                    onNavigate={navigate}
                    onAuthenticate={auth.authenticate}
                    onSelectEvent={setSelectedEventId}
                    onRegisterForEvent={registration.registerForEvent}
                    onSubmitReview={catalog.submitEventReview}
                    onRemoveReview={catalog.removeEventReview}
                    onEditComment={catalog.editEventComment}
                    onEditReview={catalog.editEventReview}
                    onSubmitSuggestion={moderation.submitSuggestion}
                    onEventsUpdated={catalog.setEvents}
                    onRefreshMyEvents={moderation.refreshMyEventRequests}
                    onRefreshModerationData={moderation.refreshModerationData}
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
