import type { EventRecord, PublicDataResponse } from "../../../entities/catalog";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getEvent, loadPublicData, mapCatalogData } from "../../../entities/catalog";
import { resolveUserLogins } from "../../../entities/user";
import { getEventRegistrationCount } from "../../../entities/registration";

function mergePreservedAttendees(
    nextEvents: EventRecord[],
    previousEvents: EventRecord[],
): EventRecord[] {
    const attendeesById = new Map(
        previousEvents.map((event) => [event.id, event.attendees] as const),
    );
    return nextEvents.map((event) => ({
        ...event,
        attendees: attendeesById.get(event.id) ?? 0,
    }));
}

function applyResolvedOrganizers(
    events: EventRecord[],
    loginById: Map<string, string>,
): EventRecord[] {
    return events.map((event) =>
        event.owner
            ? {
                ...event,
                organizer: loginById.get(event.owner) ?? event.organizer,
            }
            : event
    );
}

export function useCatalogData() {
    const version = useRef(0);
    const [events, setEvents] = useState<EventRecord[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [catalog, setCatalog] = useState(() =>
        mapCatalogData({ categories: [], venues: [], events: [] })
    );
    const { categories, venues, categoryIds } = catalog;
    const lookups = useMemo(
        () => ({
            categoriesById: catalog.categoriesById,
            venuesById: catalog.venuesById,
        }),
        [catalog],
    );

    const applyPublicCatalog = useCallback(
        (publicData: PublicDataResponse, preserveAttendees = false) => {
            const revision = ++version.current;
            const mapped = mapCatalogData(publicData);
            setCatalog(mapped);

            if (preserveAttendees) {
                setEvents((previousEvents) =>
                    mergePreservedAttendees(mapped.events, previousEvents)
                );
            } else {
                setEvents(mapped.events);
            }

            void resolveUserLogins(
                mapped.events.flatMap((event) => (event.owner ? [event.owner] : [])),
            ).then((loginById) => {
                if (version.current === revision) {
                    setEvents((previousEvents) =>
                        applyResolvedOrganizers(
                            previousEvents,
                            loginById,
                        )
                    );
                }
            });

            void Promise.all(mapped.events.map(async (event) => {
                try {
                    return [event.id, await getEventRegistrationCount(event.id)] as const;
                } catch {
                    return [event.id, null] as const;
                }
            })).then((counts) => {
                if (version.current !== revision) return;
                const byId = new Map(counts);
                setEvents((previous) =>
                    previous.map((event) => {
                        const count = byId.get(event.id);
                        return count == null ? event : { ...event, attendees: count };
                    })
                );
            });
            return mapped;
        },
        [],
    );

    const refresh = useCallback(async () => {
        const publicData = await loadPublicData();
        applyPublicCatalog(publicData, true);
    }, [applyPublicCatalog]);

    useEffect(() => {
        let mounted = true;
        loadPublicData()
            .then((publicData) => {
                if (!mounted) return;
                applyPublicCatalog(publicData);
            })
            .catch((error: Error) => {
                if (mounted) {
                    setEventsError(error.message);
                    window.alert(
                        `Could not load events and event data: ${error.message}`,
                    );
                }
            })
            .finally(() => {
                if (mounted) setEventsLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [applyPublicCatalog]);

    const refreshEventAttendees = useCallback(async (eventIds: string[]) => {
        const counts = await Promise.all(
            eventIds.map(async (eventId) => {
                try {
                    const count = await getEventRegistrationCount(eventId);
                    return [eventId, count] as const;
                } catch {
                    return [eventId, null] as const;
                }
            }),
        );
        const countByEventId = new Map(counts);
        setEvents((prev) =>
            prev.map((event) => {
                const count = countByEventId.get(event.id);
                return count == null ? event : { ...event, attendees: count };
            })
        );
    }, []);

    const loadEvent = useCallback(async (id: string) => {
        const event = await getEvent(id, lookups.categoriesById, lookups.venuesById);
        const [names, attendees] = await Promise.all([
            resolveUserLogins(event.owner ? [event.owner] : []),
            getEventRegistrationCount(id).catch(() => 0),
        ]);
        const resolved = applyResolvedOrganizers([{ ...event, attendees }], names)[0];
        setEvents((previous) =>
            previous.some((item) => item.id === id)
                ? previous.map((item) => item.id === id ? resolved : item)
                : [...previous, resolved]
        );
    }, [lookups]);

    return {
        events,
        lookups,
        setEvents,
        eventsLoading,
        eventsError,
        venues,
        categories,
        categoryIds,
        applyPublicCatalog,
        refresh,
        loadEvent,
        refreshEventAttendees,
    };
}
