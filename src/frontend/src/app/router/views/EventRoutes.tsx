import { useEffect, useState } from "react";
import { getErrorMessage } from "../../../shared/lib/errors";
import { useEventFeedback } from "../../../features/manage-event-feedback";
import type { AppModel } from "../../model/useAppModel";
import { EventsPage } from "../../../pages/events";
import { EventDetail } from "../../../pages/event-detail";
import { CalendarPage } from "../../../pages/calendar";
export function EventsRoute({ model }: { model: AppModel }) {
    const { catalog, filters, navigation, registration, auth, currentTime, eventList } = model;
    return (
        <EventsPage
            events={eventList.page.items}
            pagination={eventList.page}
            categories={catalog.categories}
            loading={catalog.eventsLoading || eventList.loading}
            error={catalog.eventsError || eventList.error}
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

export function EventDetailRoute({ model }: { model: AppModel }) {
    const { selectedEvent, auth, registration, navigation, currentTime, catalog } = model;
    const feedback = useEventFeedback({
        selectedEventId: navigation.selectedEventId,
        user: auth.user,
        registeredIds: auth.registrations.state.registeredIds,
        events: catalog.events,
        currentTime,
    });
    const eventId = navigation.selectedEventId;
    const [detailError, setDetailError] = useState<{ id: string; message: string }>();
    const { loadEvent, eventsLoading } = catalog;
    useEffect(() => {
        if (!eventId || eventsLoading || selectedEvent) return;
        let active = true;
        loadEvent(eventId).catch((error: unknown) => {
            if (active) setDetailError({ id: eventId, message: getErrorMessage(error) });
        });
        return () => {
            active = false;
        };
    }, [eventId, eventsLoading, loadEvent, selectedEvent]);
    if (!selectedEvent) {
        return <p>{detailError?.id === eventId ? detailError?.message : "Loading event..."}</p>;
    }

    return (
        <EventDetail
            key={selectedEvent.id}
            event={selectedEvent}
            feedback={{
                commentsPage: feedback.commentsPage,
                reviewsPage: feedback.reviewsPage,
                onSubmitReview: (
                    rating,
                    comment,
                ) => feedback.submitEventReview(
                    selectedEvent.id,
                    rating,
                    comment,
                ),
                onRemoveReview: (reviewId) =>
                    feedback.removeEventReview(selectedEvent.id, reviewId),
                onEditComment: feedback.editEventComment,
                onEditReview: feedback.editEventReview,
            }}
            viewer={{ currentUserId: auth.user?.id, canModerate: auth.canModerate }}
            registration={{
                registered: auth.registrations.state.registeredIds.includes(selectedEvent.id),
                paymentPending: auth.registrations.state.pendingPaymentIds.includes(
                    selectedEvent.id,
                ),
                onRegister: () => registration.registerForEvent(selectedEvent),
            }}
            currentTime={currentTime}
            onBack={() => navigation.selectEvent(null)}
        />
    );
}

export function CalendarRoute({ model }: { model: AppModel }) {
    const { catalog, auth, navigation } = model;
    const calendarIds = new Set(auth.registrations.state.calendarIds);
    const events = catalog.events.filter((event) => calendarIds.has(event.id));
    return <CalendarPage events={events} onOpen={navigation.selectEvent} />;
}
