import { Navigate, Route, Routes } from "react-router";
import { EventsPage } from "../pages/EventBrowsePage.tsx";
import { CalendarPage } from "../pages/CalendarPage.tsx";
import { SuggestPage } from "../pages/SuggestPage.tsx";
import {
    AuthenticatedUser,
    CategoryRecord,
    EventFeedbackPage,
    EventRecord,
    PendingSuggestion,
    ServerPage,
    Suggestion,
    SuggestionDraft,
    UserRecord,
    VenueRecord,
} from "../types.ts";
import { AuthSection, EventDetailSection } from "./PublicSections.tsx";
import { CreateEventSection, MyEventsSection } from "./EventManagementSections.tsx";
import { ModerationSection, PaymentsSection, UsersSection } from "./AdminSections.tsx";

function getCalendarEvents(
    events: EventRecord[],
    calendarIds: string[],
): EventRecord[] {
    const calendarIdSet = new Set(calendarIds);
    return events.filter((event) => calendarIdSet.has(event.id));
}

export interface AppContentProps {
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
    onPageChange: (page: number) => void;
    onReloadUsers: () => void;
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
}: AppContentProps) {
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
            <Route path="/" element={eventsPageView} />
            <Route path="/spa/events" element={eventsPageView} />
            <Route
                path="/spa/events/:eventId"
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
                        events={getCalendarEvents(events, calendarIds)}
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
                    : eventsPageView}
            />
            <Route
                path="/spa/my-events"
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
                    : eventsPageView}
            />
            <Route
                path="/spa/users"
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
            <Route path="*" element={<Navigate to="/spa/events" replace />} />
        </Routes>
    );
}
