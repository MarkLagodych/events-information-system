import { useAppNavigation } from "../router/useAppNavigation";
import { useState, useCallback, useMemo } from "react";
import type { CategoryRecord } from "../../entities/catalog";
import { useNotice } from "../../shared/lib/useNotice";
import { useCurrentTime } from "../../shared/lib/useCurrentTime";
import { useAuthSession } from "../../features/auth";
import { useAdminUsers } from "../../features/manage-users";
import { useCatalogData, resolveDisplayEvents, filterVisibleEvents } from "../../features/browse-events";
import { useEventFeedback } from "../../features/manage-event-feedback";
import { useEventRegistration } from "../../features/register-for-event";
import { useModerationAndSuggestions } from "../../features/moderate-requests";

export function useAppModel() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<CategoryRecord | null>(null);
    const navigation = useAppNavigation();
    const { page, selectedEventId, navigate } = navigation;

    const { notice, flash } = useNotice();
    const currentTime = useCurrentTime();

    const auth = useAuthSession(flash, navigate);
    const usersPage = useAdminUsers(auth.isAdmin, page, flash);
    const catalog = useCatalogData(flash);
    const feedback = useEventFeedback({
        flash,
        selectedEventId,
        user: auth.user,
        registeredIds: auth.registrations.state.registeredIds,
        events: catalog.events,
        setEvents: catalog.setEvents,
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
        registrations: auth.registrations,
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

    return {
        navigation,
        auth,
        usersPage,
        catalog,
        feedback,
        registration,
        moderation,
        filters: { query, setQuery, setCategory, visibleEvents },
        selectedEvent,
        updateCatalogEvents,
        currentTime,
        notice,
        flash,
    };
}

export type AppModel = ReturnType<typeof useAppModel>;
