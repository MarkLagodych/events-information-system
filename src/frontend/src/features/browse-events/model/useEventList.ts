import { useCallback, useMemo } from "react";
import type {
    BackendCategory,
    BackendVenue,
    CategoryRecord,
    EventRecord,
} from "../../../entities/catalog";
import { getEventsPage } from "../../../entities/catalog";
import { resolveUserLogins } from "../../../entities/user";
import { getEventRegistrationCount } from "../../../entities/registration";
import type { PageParams } from "../../../shared/api/types";
import { useServerPage } from "../../../shared/api/useServerPage";
import { useLocalPage } from "../../../shared/api/useLocalPage";
import { filterVisibleEvents } from "../lib/eventMappers";

interface EventListOptions {
    events: EventRecord[];
    categories: CategoryRecord[];
    lookups: {
        categoriesById: Map<number, BackendCategory>;
        venuesById: Map<number, BackendVenue>;
    };
    query: string;
    category: CategoryRecord | null;
    canModerate: boolean;
    enabled: boolean;
}

export function useEventList({
    events,
    categories,
    lookups,
    query,
    category,
    canModerate,
    enabled,
}: EventListOptions) {
    const filtered = Boolean(query.trim() || category);
    const fetcher = useCallback(async (params: PageParams) => {
        const result = await getEventsPage(params, lookups.categoriesById, lookups.venuesById);
        const logins = await resolveUserLogins(
            result.items.flatMap((event) => event.owner ? [event.owner] : []),
        );
        const items = await Promise.all(result.items.map(async (event) => ({
            ...event,
            organizer: event.owner ? logins.get(event.owner) ?? event.organizer : event.organizer,
            attendees: await getEventRegistrationCount(event.id).catch(() => event.attendees),
        })));
        return { ...result, items };
    }, [lookups]);
    const server = useServerPage(fetcher, 9, enabled && !filtered, "public-events");
    const matching = useMemo(
        () => filterVisibleEvents(events, query, category, categories, canModerate),
        [events, query, category, categories, canModerate],
    );
    const local = useLocalPage(matching, 9, JSON.stringify([query, category?.id]));
    const byId = new Map(events.map((event) => [event.id, event]));
    const items = server.items.map((event) => {
        const cached = byId.get(event.id);
        return cached
            ? {
                ...event,
                organizer: cached.organizer === "Organizer" ? event.organizer : cached.organizer,
            }
            : event;
    });
    return {
        page: filtered ? local : { ...server, items },
        loading: !filtered && server.loading,
        error: filtered ? "" : server.error,
        reload: server.reload,
    };
}
