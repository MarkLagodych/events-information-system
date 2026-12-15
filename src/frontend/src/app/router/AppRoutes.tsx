import { routePaths } from "./paths.ts";
import type { EventRecord, EventFeedbackPage, VenueRecord, CategoryRecord } from "../../entities/catalog/index.ts";
import type { AuthenticatedUser, UserRecord } from "../../entities/user/index.ts";
import type { ServerPage } from "../../shared/api/types.ts";
import type { Suggestion, PendingSuggestion, SuggestionDraft } from "../../entities/suggestion/index.ts";
import { EventsPage } from "../../pages/events/index.ts";
import { Routes, Route, Navigate } from "react-router";
import { EventDetailSection } from "../../pages/event-detail/index.ts";
import { AuthSection } from "../../pages/auth/index.ts";
import { CalendarPage } from "../../pages/calendar/index.ts";
import { SuggestPage } from "../../pages/suggest/index.ts";
import { MyEventsSection } from "../../pages/my-events/index.ts";
import { CreateEventSection } from "../../pages/create-event/index.ts";
import { ModerationSection } from "../../pages/moderation/index.ts";
import { PaymentsSection } from "../../pages/payments/index.ts";
import { UsersSection } from "../../pages/users/index.ts";

function getCalendarEvents(
    events: EventRecord[],
    calendarIds: string[],
): EventRecord[] {
    const calendarIdSet = new Set(calendarIds);
    return events.filter((event) => calendarIdSet.has(event.id));
}

export interface AppRoutesProps {
    user: AuthenticatedUser | null;
    isRegistered: boolean;
    canModerate: boolean;
    isAdmin: boolean;
    authBusy: boolean;
    authError: string;
    events: EventRecord[];
    eventsPage: ServerPage<EventRecord>;
    visibleEvents: EventRecord[];
    selectedEvent?: EventRecord;
    commentsPage: EventFeedbackPage;
    reviewsPage: EventFeedbackPage;
    eventsLoading: boolean;
    eventsError: string;
    venues: VenueRecord[];
    users: UserRecord[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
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
        credentials: { email: string; login: string; password: string; },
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
    onPageChange: (page: number) => void;
    onReloadUsers: () => void;
    onQueryChange: (query: string) => void;
    onCategoryChange: (category: CategoryRecord | null) => void;
    onFlash: (message: string) => void;
}

export function AppRoutes({
    user,
    isRegistered,
    canModerate,
    isAdmin,
    authBusy,
    authError,
    events,
    eventsPage,
    visibleEvents,
    selectedEvent,
    commentsPage,
    reviewsPage,
    eventsLoading,
    eventsError,
    venues,
    users,
    currentPage,
    totalPages,
    totalItems,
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
    onPageChange,
    onReloadUsers,
    onQueryChange,
    onCategoryChange,
    onFlash,
}: AppRoutesProps) {
    const eventsPageView = (
        <EventsPage
            events={visibleEvents}
            currentPage={eventsPage.page}
            totalPages={eventsPage.totalPages}
            totalItems={eventsPage.totalItems}
            onPageChange={eventsPage.setPage}
            categories={categories}
            loading={eventsLoading || eventsPage.loading}
            error={eventsPage.error || eventsError}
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
            <Route path={routePaths.home} element={eventsPageView} />
            <Route path={routePaths.events} element={eventsPageView} />
            <Route
                path={routePaths.eventDetail}
                element={selectedEvent
                    ? (
                        <EventDetailSection
                            event={selectedEvent}
                            commentsPage={commentsPage}
                            reviewsPage={reviewsPage}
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
                    : eventsPageView}
            />
            <Route
                path={routePaths.login}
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
                path={routePaths.register}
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
                path={routePaths.calendar}
                element={
                    <CalendarPage
                        events={getCalendarEvents(events, calendarIds)}
                        onOpen={onSelectEvent}
                    />
                }
            />
            <Route
                path={routePaths.suggest}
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
                    : eventsPageView}
            />
            <Route
                path={routePaths.myEvents}
                element={
                    <MyEventsSection
                        events={events}
                        userId={user?.id}
                        myEventRequests={myEventRequests}
                        venues={venues}
                        categories={categories}
                        onSelectEvent={onSelectEvent}
                        onRefreshMyEvents={onRefreshMyEvents}
                        onEventsUpdated={onEventsUpdated}
                        onFlash={onFlash}
                        currentTime={currentTime}
                    />
                }
            />
            <Route
                path={routePaths.create}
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
                path={routePaths.moderation}
                element={
                    <ModerationSection
                        pendingEvents={pendingEvents}
                        suggestions={suggestions}
                        onRefreshModerationData={onRefreshModerationData}
                        onFlash={onFlash}
                    />
                }
            />
            <Route
                path={routePaths.payments}
                element={isAdmin
                    ? <PaymentsSection events={events} onFlash={onFlash} />
                    : eventsPageView}
            />
            <Route
                path={routePaths.users}
                element={
                    <UsersSection
                        users={users}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        onPageChange={onPageChange}
                        onReloadUsers={onReloadUsers}
                        onFlash={onFlash}
                    />
                }
            />
            <Route path={routePaths.fallback} element={<Navigate to={routePaths.events} replace />} />
        </Routes>
    );
}
