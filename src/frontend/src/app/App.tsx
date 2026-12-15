import { useAppNavigation } from "./router/useAppNavigation.ts";
import { MainTemplate } from "../shared/ui/templates/MainTemplate.tsx";
import { useState, useCallback, useMemo } from "react";
import type { CategoryRecord } from "../entities/catalog/index.ts";
import { useNotice } from "../shared/lib/useNotice.ts";
import { useCurrentTime } from "../shared/lib/useCurrentTime.ts";
import { useAuthSession } from "../features/auth/index.ts";
import { useAdminUsers } from "../features/manage-users/index.ts";
import { useCatalogData, resolveDisplayEvents, filterVisibleEvents } from "../features/browse-events/index.ts";
import { useEventRegistration, RegistrationModal } from "../features/register-for-event/index.ts";
import { useModerationAndSuggestions } from "../features/moderate-requests/index.ts";
import { NoticeBanner } from "../shared/ui/molecules/NoticeBanner.tsx";
import { AppHeader } from "../widgets/app-header/index.ts";
import { AppRoutes } from "./router/AppRoutes.tsx";
import { AppFooter } from "../widgets/app-footer/index.ts";

export function App() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<CategoryRecord | null>(null);
    const { page, selectedEventId, mobileMenu, navigate, selectEvent, toggleMobileMenu } = useAppNavigation();

    const { notice, flash } = useNotice();
    const currentTime = useCurrentTime();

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
        <MainTemplate
            notice={<NoticeBanner notice={notice} />}
            header={<AppHeader
                page={page}
                user={auth.user}
                role={auth.role}
                isRegistered={auth.isRegistered}
                canModerate={auth.canModerate}
                isAdmin={auth.isAdmin}
                mobileMenu={mobileMenu}
                onNavigate={navigate}
                onToggleMobileMenu={toggleMobileMenu}
                onSignOut={auth.signOut}
            />}
            overlay={<RegistrationModal
                event={registration.registrationEvent ?? null}
                ticketType={registration.selectedTicketType}
                onTicketTypeChange={registration.setSelectedTicketType}
                onCancel={registration.cancelRegistration}
                onConfirm={registration.confirmRegistration}
            />}
            footer={<AppFooter />}
        >
            <AppRoutes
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
        </MainTemplate>
    );
}
