import { useCallback, useMemo, useState } from "react";
import { useLocation, useMatch, useNavigate } from "react-router";
import { AppFooter, AppHeader, NoticeBanner } from "./components/AppChrome.tsx";
import { RegistrationModal } from "./components/RegistrationModal.tsx";
import {
    filterVisibleEvents,
    resolveDisplayEvents,
    useAdminUsers,
    useAuthSession,
    useCatalogData,
    useCurrentTime,
    useEventRegistration,
    useModerationAndSuggestions,
    useNotice,
} from "./appData.ts";
import { AppContent } from "./appSections.tsx";
import { CategoryRecord } from "./types.ts";
import "./App.css";

export function App() {
    const location = useLocation();
    const routerNavigate = useNavigate();
    const eventMatch = useMatch("/spa/events/:eventId");
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<CategoryRecord | null>(null);
    const [mobileMenu, setMobileMenu] = useState(false);

    const { notice, flash } = useNotice();
    const currentTime = useCurrentTime();

    // URL `/spa/abc/def` -> page `abc`, fall back to `events`
    const page = location.pathname === "/" ? "events" : location.pathname.split("/")[2] ?? "events";

    const selectedEventId = eventMatch?.params.eventId ?? null;

    const navigate = useCallback((nextPage: string) => {
        const path = `/spa/${nextPage}`;
        routerNavigate(path);
        setMobileMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [routerNavigate]);

    const selectEvent = useCallback((eventId: string | null) => {
        routerNavigate(
            eventId ? `/spa/events/${encodeURIComponent(eventId)}` : "/spa/events",
        );
    }, [routerNavigate]);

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
        () =>
            filterVisibleEvents(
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
                    registeredIds={auth.registeredIds}
                    pendingPaymentIds={auth.pendingPaymentIds}
                    calendarIds={auth.calendarIds}
                    currentTime={currentTime}
                    onClearAuthError={() => auth.setAuthError("")}
                    onNavigate={navigate}
                    onAuthenticate={auth.authenticate}
                    onSelectEvent={selectEvent}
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
