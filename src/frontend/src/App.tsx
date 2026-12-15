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
    const usersPage = useAdminUsers(auth.isAdmin, page, flash);
    const catalog = useCatalogData({
        flash,
        selectedEventId,
        user: auth.user,
        registeredIds: auth.registeredIds,
        currentTime,
    });
    const updateCatalogEvents = useCallback(
        (nextEvents: Parameters<typeof catalog.setEvents>[0]) => {
            catalog.setEvents(nextEvents);
            catalog.eventsPage.reload();
        },
        [catalog.setEvents, catalog.eventsPage.reload],
    );
    const registrationEvents = useMemo(() => {
        const eventsById = new Map(
            catalog.events.map((event) => [event.id, event] as const),
        );
        for (const event of catalog.eventsPage.items) {
            eventsById.set(event.id, event);
        }
        return [...eventsById.values()];
    }, [catalog.events, catalog.eventsPage.items]);
    const registration = useEventRegistration({
        events: registrationEvents,
        isRegistered: auth.isRegistered,
        registeredIds: auth.registeredIds,
        registrationIds: auth.registrationIds,
        pendingPaymentIds: auth.pendingPaymentIds,
        setRegisteredIds: auth.setRegisteredIds,
        setCalendarIds: auth.setCalendarIds,
        setRegistrationIds: auth.setRegistrationIds,
        setPendingPaymentIds: auth.setPendingPaymentIds,
        setEvents: updateCatalogEvents,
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
        () =>
            resolveDisplayEvents(
                catalog.eventsPage.items,
                auth.user,
                usersPage.items,
            ),
        [catalog.eventsPage.items, auth.user, usersPage.items],
    );
    const catalogDisplayEvents = useMemo(
        () => resolveDisplayEvents(catalog.events, auth.user, usersPage.items),
        [catalog.events, auth.user, usersPage.items],
    );
    const selectedEvent = displayEvents.find((event) => event.id === selectedEventId) ??
        catalogDisplayEvents.find((event) => event.id === selectedEventId);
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
                    eventsPage={catalog.eventsPage}
                    visibleEvents={visibleEvents}
                    selectedEvent={selectedEvent}
                    commentsPage={catalog.commentsPage}
                    reviewsPage={catalog.reviewsPage}
                    eventsLoading={catalog.eventsLoading}
                    eventsError={catalog.eventsError}
                    venues={catalog.venues}
                    users={usersPage.items}
                    currentPage={usersPage.page}
                    totalPages={usersPage.totalPages}
                    totalItems={usersPage.totalItems}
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
                    onEventsUpdated={updateCatalogEvents}
                    onRefreshMyEvents={moderation.refreshMyEventRequests}
                    onRefreshModerationData={moderation.refreshModerationData}
                    onPageChange={usersPage.setPage}
                    onReloadUsers={usersPage.reload}
                    onQueryChange={setQuery}
                    onCategoryChange={setCategory}
                    onFlash={flash}
                />
            </main>
            <AppFooter />
        </div>
    );
}
