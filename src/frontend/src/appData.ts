import { useCallback, useEffect, useState } from "react";
import {
    authenticate as authenticateWithApi,
    cancelEventRegistration,
    clearSavedToken,
    createCategoryRequest,
    createVenueRequest,
    deleteComment,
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
    submitEventComment,
    submitEventRating,
    updateComment,
    updateEventReview,
} from "./services/api.ts";
import { toEventRecord } from "./services/eventMapper.ts";
import {
    categoryAndDescendantIds,
    categoryPath,
    flattenCategories,
} from "./services/category.ts";

import type {
    AuthenticatedUser,
    CategoryRecord,
    EventRecord,
    PendingSuggestion,
    Suggestion,
    SuggestionDraft,
    UserRecord,
    VenueRecord,
} from "./types.ts";

type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;
type ModerationQueueResponse = Awaited<ReturnType<typeof loadModerationQueue>>;
type MySuggestionRequestsResponse = Awaited<
    ReturnType<typeof getMySuggestionRequests>
>;
type EventFeedbackResponse = Awaited<ReturnType<typeof getEventFeedback>>;

export function formatStatus(status: string): string {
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

export function mapCatalogData(publicData: PublicDataResponse) {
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
        categoryRecords.map((
            item,
        ) => [categoryNames.get(item.id) ?? item.name, item.id]),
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

export function mapModerationSuggestions(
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
            kind: item.parentId == null
                ? ("category" as const)
                : ("subcategory" as const),
            name: item.name,
            parent: item.parentId == null
                ? undefined
                : categoryNames.get(item.parentId),
        })),
    ];
}

export function mapMySuggestions(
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
            kind: item.parentId == null
                ? ("category" as const)
                : ("subcategory" as const),
            name: item.name,
            parent: item.parentId == null
                ? undefined
                : categoryNameById.get(item.parentId) ?? "Parent category",
            status: formatStatus(item.status),
            rejectionReason: item.rejectionReason?.trim() || null,
        })),
    ];
}

export function mapEventFeedback(
    { comments, reviews }: EventFeedbackResponse,
    user: AuthenticatedUser | null,
    loginById: Map<string, string>,
) {
    const resolveAuthor = (authorId: string) =>
        authorId === user?.id
            ? user.login
            : loginById.get(authorId) ?? "Attendee";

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

    const ratings = feedback.flatMap((
        item,
    ) => (item.rating == null ? [] : [item.rating]));
    const rating = ratings.length
        ? ratings.reduce((total, value) => total + value, 0) / ratings.length
        : null;

    return { feedback, rating };
}

export function resolveDisplayEvents(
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

export function filterVisibleEvents(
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
        const matchesCategory = matchingCategoryIds == null ||
            matchingCategoryIds.has(event.categoryId);
        const allowedByStatus = event.status === "Approved" || canModerate;
        return matchesQuery && matchesCategory && allowedByStatus;
    });
}

export function useNotice() {
    const [notice, setNotice] = useState("");

    const flash = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }, []);

    return { notice, flash };
}

export function useCurrentTime() {
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());
        updateTime();
        const interval = window.setInterval(updateTime, 60_000);
        return () => window.clearInterval(interval);
    }, []);

    return currentTime;
}

export function useAuthSession(
    flash: (message: string) => void,
    onNavigate: (nextPage: string) => void,
) {
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState<string[]>([]);
    const [registrationIds, setRegistrationIds] = useState<
        Record<string, number>
    >({});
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
            .filter((registration) =>
                !pendingIds.includes(registration.eventId)
            )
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
                        void loadMyRegistrations(savedToken).catch(
                            (error: Error) => {
                                if (mounted) {
                                    if (
                                        /401|unauthorized/i.test(error.message)
                                    ) {
                                        clearAuthState();
                                    }
                                    flash(
                                        `Could not load your registrations: ${error.message}`,
                                    );
                                }
                            },
                        );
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
                        flash(
                            `Your saved session could not be restored: ${error.message}`,
                        );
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
            flash(
                mode === "login"
                    ? "Signed in successfully."
                    : "Account created successfully.",
            );
        } catch (error) {
            setAuthError(
                error instanceof Error
                    ? error.message
                    : "Authentication failed.",
            );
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

export function useAdminUsers(
    isAdmin: boolean,
    page: string,
    flash: (message: string) => void,
) {
    const [users, setUsers] = useState<UserRecord[]>([]);

    useEffect(() => {
        if (isAdmin && page === "users") {
            getUsers()
                .then(setUsers)
                .catch((error: Error) =>
                    flash(`Could not load users: ${error.message}`)
                );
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

export function useCatalogData({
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
                        previousEvents.map((
                            event,
                        ) => [event.id, event.attendees]),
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
                mapped.events.flatMap((event) =>
                    event.owner ? [event.owner] : []
                ),
            ).then((loginById) => {
                setEvents((previousEvents) =>
                    previousEvents.map((event) =>
                        event.owner
                            ? {
                                ...event,
                                organizer: loginById.get(event.owner) ??
                                    event.organizer,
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
                    flash(
                        `Could not load events and event data: ${error.message}`,
                    );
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
                const count = counts.find(([eventId]) => eventId === event.id)
                    ?.[1];
                return count == null ? event : { ...event, attendees: count };
            })
        );
    }, []);

    useEffect(() => {
        if (events.length === 0) return;
        void refreshEventAttendees(events.map((event) => event.id)).catch(
            (error: Error) => {
                flash(`Could not load attendee counts: ${error.message}`);
            },
        );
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
                    event.id === eventId
                        ? { ...event, reviews: feedback, rating }
                        : event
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

    async function submitEventReview(
        eventId: string,
        rating: number,
        comment: string,
    ) {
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
                        refreshError instanceof Error
                            ? refreshError.message
                            : "Request failed."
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
    setRegistrationIds: React.Dispatch<
        React.SetStateAction<Record<string, number>>
    >;
    setPendingPaymentIds: React.Dispatch<React.SetStateAction<string[]>>;
    setEvents: React.Dispatch<React.SetStateAction<EventRecord[]>>;
    refreshEventAttendees: (eventIds: string[]) => Promise<void>;
    currentTime: number;
    flash: (message: string) => void;
}

export function useEventRegistration({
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
    const [registrationEventId, setRegistrationEventId] = useState<
        string | null
    >(null);
    const [selectedTicketType, setSelectedTicketType] = useState("");

    const registrationEvent = events.find((event) =>
        event.id === registrationEventId
    );
    const selectedTicket = registrationEvent?.ticketTypes.find(
        (ticket) => ticket.name === selectedTicketType,
    );
    const paymentRequired =
        registrationEvent?.advancePaymentRequired === true &&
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
            return flash(
                "Payment pending. You can register after the administrator confirms it.",
            );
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
        flash(
            "Registration cancelled. The event was removed from your calendar.",
        );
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
                throw new Error(
                    "The backend did not return a registration ID.",
                );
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
                prev.includes(registrationEvent.id)
                    ? prev
                    : [...prev, registrationEvent.id]
            );
        } else {
            setRegisteredIds((prev) =>
                prev.includes(registrationEvent.id)
                    ? prev
                    : [...prev, registrationEvent.id]
            );
            setCalendarIds((prev) =>
                prev.includes(registrationEvent.id)
                    ? prev
                    : [...prev, registrationEvent.id]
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
            void refreshEventAttendees([registrationEvent.id]).catch(
                (error: Error) => {
                    flash(
                        `Registration saved, but attendee count could not be refreshed: ${error.message}`,
                    );
                },
            );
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

export function useModerationAndSuggestions({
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
        const [queue, publicData] = await Promise.all([
            loadModerationQueue(),
            loadPublicData(),
        ]);
        const { categoriesById, venuesById, categoryNames } =
            applyPublicCatalog(
                publicData,
                true,
            );
        setPendingEvents(
            queue.events.map((event) =>
                toEventRecord(event, categoriesById, venuesById)
            ),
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
            const message = error instanceof Error
                ? error.message
                : "Request failed.";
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
                flash(
                    `Could not load your pending suggestions: ${error.message}`,
                );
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
                const parentId = suggestion.kind === "subcategory"
                    ? suggestion.parentId
                    : null;
                if (suggestion.kind === "subcategory" && parentId == null) {
                    throw new Error("Choose an existing parent category.");
                }
                await createCategoryRequest(
                    suggestion.name.trim(),
                    parentId ?? null,
                );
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
