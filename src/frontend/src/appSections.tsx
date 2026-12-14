import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AuthPage } from "./components/AuthPage.tsx";
import { ModerationPage } from "./components/ModerationPage.tsx";
import { UsersPage } from "./components/UsersPage.tsx";
import { PaymentPage } from "./components/PaymentPage.tsx";
import { EventsPage } from "./components/EventBrowsePages.tsx";
import { EventDetail } from "./components/EventDetailPage.tsx";
import { CreateEventPage } from "./components/CreateEventPage.tsx";
import { CalendarPage } from "./components/CalendarPage.tsx";
import { MyEventsPage } from "./components/MyEventsPage.tsx";
import { SuggestPage } from "./components/SuggestPage.tsx";
import {
    approveCategoryRequest,
    approveEventRequest,
    approveVenueRequest,
    confirmEventRegistrationPayment,
    createEvent as createEventRequest,
    createUser as createUserRequest,
    deleteEvent,
    getAllEventRegistrations,
    getUsers,
    loadPublicData,
    rejectCategoryRequest,
    rejectEventRequest,
    rejectVenueRequest,
    setUserActive,
    setUserRole,
    updateEvent,
    updateUserProfile,
    updateVenue,
} from "./services/api.ts";
import { mapCatalogData } from "./appData.ts";
import {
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

interface NoticeBannerProps {
    notice: string;
}

export function NoticeBanner({ notice }: NoticeBannerProps) {
    if (!notice) return null;

    return (
        <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl">
            🔔 {notice}
        </div>
    );
}

export function AppFooter() {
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
    onSubmitReview: (
        eventId: string,
        rating: number,
        comment: string,
    ) => Promise<void>;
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
            const reason = window.prompt(
                "Enter a reason for rejecting this event request:",
            );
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
            const reason = window.prompt(
                "Enter a reason for rejecting this request:",
            );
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
                else {await rejectVenueRequest(
                        suggestion.requestId,
                        rejectionReason,
                    );}
            } else if (approved) {
                await approveCategoryRequest(suggestion.requestId);
            } else {
                await rejectCategoryRequest(
                    suggestion.requestId,
                    rejectionReason,
                );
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
    const [registrations, setRegistrations] = useState<
        BackendEventRegistration[]
    >([]);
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

    async function changeUserProfile(
        target: UserRecord,
        email: string,
        login: string,
    ) {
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

    async function changeUserRole(
        target: UserRecord,
        nextRole: "USER" | "MODERATOR",
    ) {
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
    onSubmitReview: (
        eventId: string,
        rating: number,
        comment: string,
    ) => Promise<void>;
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

export function AppContent({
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
    function onDeleteEvent(event: EventRecord) {
        if (!window.confirm(`Delete "${event.title}"?`)) return;

        void deleteEvent(event.id)
            .then(() => onRefreshMyEvents())
            .then(async () => {
                const publicData = await loadPublicData();
                onEventsUpdated(mapCatalogData(publicData).events);
            })
            .then(() => onFlash("Event deleted."))
            .catch((error: Error) => onFlash(`Could not delete event: ${error.message}`));
    }

    function onEditEvent(event: EventRecord) {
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
            .catch((error: Error) => onFlash(`Could not update event: ${error.message}`));
    }

    const eventsPage = (
        <EventsPage
            events={visibleEvents}
            categories={categories}
            loading={eventsLoading}
            error={eventsError}
            query={query}
            setQuery={onQueryChange}
            setCategory={onCategoryChange}
            onOpen={onSelectEvent}
            onRegister={onRegisterForEvent}
            registeredIds={registeredIds}
            pendingPaymentIds={pendingPaymentIds}
            currentTime={currentTime}
        />
    );

    return (
        <Routes>
            <Route path="/" element={eventsPage} />
            <Route path="/spa/events" element={eventsPage} />
            <Route
                path="/spa/events/:eventId"
                element={selectedEvent
                    ? (
                        <EventDetailSection
                            event={selectedEvent}
                            registered={registeredIds.includes(
                                selectedEvent.id,
                            )}
                            paymentPending={pendingPaymentIds.includes(
                                selectedEvent.id,
                            )}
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
                    )
                    : eventsPage}
            />
            <Route
                path="/spa/login"
                element={
                    <AuthSection
                        mode="login"
                        busy={authBusy}
                        error={authError}
                        onClearError={onClearAuthError}
                        onNavigate={onNavigate}
                        onAuthenticate={onAuthenticate}
                    />
                }
            />
            <Route
                path="/spa/register"
                element={
                    <AuthSection
                        mode="register"
                        busy={authBusy}
                        error={authError}
                        onClearError={onClearAuthError}
                        onNavigate={onNavigate}
                        onAuthenticate={onAuthenticate}
                    />
                }
            />
            <Route
                path="/spa/calendar"
                element={
                    <CalendarPage
                        events={events.filter((event) => calendarIds.includes(event.id))}
                        onOpen={onSelectEvent}
                    />
                }
            />
            <Route
                path="/spa/suggest"
                element={isRegistered
                    ? (
                        <SuggestPage
                            categories={categories}
                            requests={mySuggestions}
                            loading={mySuggestionsLoading}
                            error={mySuggestionsError}
                            onSubmit={(suggestion) => void onSubmitSuggestion(suggestion)}
                        />
                    )
                    : eventsPage}
            />
            <Route
                path="/spa/my-events"
                element={
                    <MyEventsPage
                        events={events.filter((event) =>
                            event.owner === user?.id &&
                            !myEventRequests.some((request) =>
                                request.id === event.id &&
                                request.status === "Pending"
                            )
                        )}
                        requests={myEventRequests}
                        venues={venues}
                        categories={categories}
                        onOpen={onSelectEvent}
                        onEdit={onEditEvent}
                        onDelete={onDeleteEvent}
                    />
                }
            />
            <Route
                path="/spa/create"
                element={
                    <CreateEventSection
                        venues={venues}
                        categories={categories}
                        onSuggest={onSubmitSuggestion}
                        onEventsUpdated={onEventsUpdated}
                        onNavigate={onNavigate}
                        onFlash={onFlash}
                    />
                }
            />
            <Route
                path="/spa/moderation"
                element={
                    <ModerationSection
                        pendingEvents={pendingEvents}
                        venues={venues}
                        suggestions={suggestions}
                        onRefreshModerationData={onRefreshModerationData}
                        onFlash={onFlash}
                    />
                }
            />
            <Route
                path="/spa/payments"
                element={isAdmin
                    ? <PaymentsSection events={events} onFlash={onFlash} />
                    : eventsPage}
            />
            <Route
                path="/spa/users"
                element={
                    <UsersSection
                        users={users}
                        onUsersUpdated={onUsersUpdated}
                        onFlash={onFlash}
                    />
                }
            />
            <Route path="*" element={<Navigate to="/spa/events" replace />} />
        </Routes>
    );
}
