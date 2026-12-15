import { EventsPage } from "../../pages/events";
import { EventDetail } from "../../pages/event-detail";
import { AuthSection } from "../../pages/auth";
import { CalendarPage } from "../../pages/calendar";
import { SuggestPage } from "../../pages/suggest";
import { MyEventsSection } from "../../pages/my-events";
import { CreateEventSection } from "../../pages/create-event";
import { ModerationSection } from "../../pages/moderation";
import { PaymentsSection } from "../../pages/payments";
import { UsersSection } from "../../pages/users";
import type { AppModel } from "../model/useAppModel";

export function renderEvents({ catalog, filters, navigation, registration, auth, currentTime }: AppModel) {
    return (
        <EventsPage
            events={filters.visibleEvents}
            pagination={catalog.eventsPage}
            categories={catalog.categories}
            loading={catalog.eventsLoading || catalog.eventsPage.loading}
            error={catalog.eventsPage.error || catalog.eventsError}
            filters={filters}
            onOpen={navigation.selectEvent}
            registration={{
                registeredIds: auth.registrations.state.registeredIds,
                pendingPaymentIds: auth.registrations.state.pendingPaymentIds,
                currentTime,
                onRegister: registration.registerForEvent,
            }}
        />
    );
}

export function renderEventDetail(model: AppModel) {
    const { selectedEvent, feedback, auth, registration, navigation, currentTime } = model;
    if (!selectedEvent) return renderEvents(model);

    return (
        <EventDetail
            event={selectedEvent}
            feedback={{
                commentsPage: feedback.commentsPage,
                reviewsPage: feedback.reviewsPage,
                onSubmitReview: (rating, comment) => feedback.submitEventReview(selectedEvent.id, rating, comment),
                onRemoveReview: (reviewId) => feedback.removeEventReview(selectedEvent.id, reviewId),
                onEditComment: feedback.editEventComment,
                onEditReview: feedback.editEventReview,
            }}
            viewer={{ currentUserId: auth.user?.id, canModerate: auth.canModerate }}
            registration={{
                registered: auth.registrations.state.registeredIds.includes(selectedEvent.id),
                paymentPending: auth.registrations.state.pendingPaymentIds.includes(selectedEvent.id),
                onRegister: () => registration.registerForEvent(selectedEvent),
            }}
            currentTime={currentTime}
            onBack={() => navigation.selectEvent(null)}
        />
    );
}

export function renderAuth({ auth, navigation }: AppModel, mode: "login" | "register") {
    return (
        <AuthSection
            mode={mode}
            busy={auth.authBusy}
            error={auth.authError}
            onClearError={() => auth.setAuthError("")}
            onNavigate={navigation.navigate}
            onAuthenticate={auth.authenticate}
        />
    );
}

export function renderCalendar({ catalog, auth, navigation }: AppModel) {
    const calendarIds = new Set(auth.registrations.state.calendarIds);
    const events = catalog.events.filter((event) => calendarIds.has(event.id));
    return <CalendarPage events={events} onOpen={navigation.selectEvent} />;
}

export function renderSuggest(model: AppModel) {
    const { auth, catalog, moderation } = model;
    if (!auth.isRegistered) return renderEvents(model);

    return (
        <SuggestPage
            categories={catalog.categories}
            requests={moderation.mySuggestions}
            loading={moderation.mySuggestionsLoading}
            error={moderation.mySuggestionsError}
            onSubmit={(suggestion) => void moderation.submitSuggestion(suggestion)}
        />
    );
}

export function renderMyEvents({ catalog, auth, moderation, navigation, updateCatalogEvents, flash, currentTime }: AppModel) {
    return (
        <MyEventsSection
            events={catalog.events}
            userId={auth.user?.id}
            myEventRequests={moderation.myEventRequests}
            venues={catalog.venues}
            categories={catalog.categories}
            onSelectEvent={navigation.selectEvent}
            onRefreshMyEvents={moderation.refreshMyEventRequests}
            onEventsUpdated={updateCatalogEvents}
            onFlash={flash}
            currentTime={currentTime}
        />
    );
}

export function renderCreate({ catalog, moderation, navigation, updateCatalogEvents, flash }: AppModel) {
    return (
        <CreateEventSection
            venues={catalog.venues}
            categories={catalog.categories}
            onSuggest={moderation.submitSuggestion}
            onEventsUpdated={updateCatalogEvents}
            onNavigate={navigation.navigate}
            onFlash={flash}
        />
    );
}

export function renderModeration({ moderation, flash }: AppModel) {
    return (
        <ModerationSection
            pendingEvents={moderation.pendingEvents}
            suggestions={moderation.suggestions}
            onRefreshModerationData={moderation.refreshModerationData}
            onFlash={flash}
        />
    );
}

export function renderPayments(model: AppModel) {
    const { auth, catalog, flash } = model;
    return auth.isAdmin
        ? <PaymentsSection events={catalog.events} onFlash={flash} />
        : renderEvents(model);
}

export function renderUsers({ usersPage, flash }: AppModel) {
    return (
        <UsersSection
            usersPage={usersPage}
            onFlash={flash}
        />
    );
}
