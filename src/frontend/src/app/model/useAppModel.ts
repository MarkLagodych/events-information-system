import { useAppNavigation } from "../router/useAppNavigation";
import { useCallback, useMemo, useState } from "react";
import type { CategoryRecord } from "../../entities/catalog";
import { useCurrentTime } from "../../shared/lib/useCurrentTime";
import { useAuthSession } from "../../features/auth";
import { resolveDisplayEvents, useCatalogData, useEventList } from "../../features/browse-events";
import { useEventRegistration } from "../../features/register-for-event";
import { useModerationAndSuggestions } from "../../features/moderate-requests";

export function useAppModel() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<CategoryRecord | null>(null);
    const navigation = useAppNavigation();
    const { page, selectedEventId, navigate } = navigation;

    const currentTime = useCurrentTime();

    const auth = useAuthSession(navigate);
    const catalog = useCatalogData();
    const displayEvents = useMemo(
        () => resolveDisplayEvents(catalog.events, auth.user),
        [catalog.events, auth.user],
    );
    const eventList = useEventList({
        events: displayEvents,
        categories: catalog.categories,
        lookups: catalog.lookups,
        query,
        category,
        canModerate: auth.canModerate,
        enabled: page === "events" && !selectedEventId && !catalog.eventsLoading,
    });
    const updateCatalogEvents = useCallback((next: Parameters<typeof catalog.setEvents>[0]) => {
        catalog.setEvents(next);
        eventList.reload();
    }, [catalog.setEvents, eventList.reload]);
    const registration = useEventRegistration({
        events: catalog.events,
        isRegistered: auth.isRegistered,
        registrations: auth.registrations,
        setEvents: updateCatalogEvents,
        refreshEventAttendees: catalog.refreshEventAttendees,
        currentTime,
    });
    const moderation = useModerationAndSuggestions({
        userId: auth.user?.id,
        canModerate: auth.canModerate,
        isRegistered: auth.isRegistered,
        isUser: auth.isUser,
        page,
        categoryIds: catalog.categoryIds,
        applyPublicCatalog: catalog.applyPublicCatalog,
    });

    const selectedEvent = displayEvents.find((event) => event.id === selectedEventId);

    return {
        eventList,
        navigation,
        auth,
        catalog,
        registration,
        moderation,
        filters: { query, setQuery, setCategory },
        selectedEvent,
        currentTime,
    };
}

export type AppModel = ReturnType<typeof useAppModel>;
