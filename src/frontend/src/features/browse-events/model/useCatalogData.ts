import type { EventRecord, VenueRecord, CategoryRecord, BackendCategory, BackendVenue, PublicDataResponse } from "../../../entities/catalog";
import { useState, useCallback, useEffect } from "react";
import type { PageParams } from "../../../shared/api/types";
import { getEventsPage, mapCatalogData, loadPublicData } from "../../../entities/catalog";
import { resolveUserLogins } from "../../../entities/user";
import { getEventRegistrationCount } from "../../../entities/registration";
import { useServerPage } from "../../../shared/api/useServerPage";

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

export function useCatalogData(flash: (message: string) => void) {
    const [events, setEvents] = useState<EventRecord[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [venues, setVenues] = useState<VenueRecord[]>([]);
    const [categories, setCategories] = useState<CategoryRecord[]>([]);
    const [categoriesById, setCategoriesById] = useState<
        Map<number, BackendCategory>
    >(new Map());
    const [venuesById, setVenuesById] = useState<
        Map<number, BackendVenue>
    >(new Map());
    const [categoryIds, setCategoryIds] = useState<Record<string, number>>({});

    const fetchEventsPage = useCallback(
        async (params: PageParams) => {
            const result = await getEventsPage(
                params,
                categoriesById,
                venuesById,
            );
            const loginById = await resolveUserLogins(
                result.items.flatMap((event) => event.owner ? [event.owner] : []),
            );
            const eventsWithOrganizers = applyResolvedOrganizers(
                result.items,
                loginById,
            );
            const registrationCounts = await Promise.all(
                eventsWithOrganizers.map(async (event) => {
                    try {
                        return [
                            event.id,
                            await getEventRegistrationCount(event.id),
                        ] as const;
                    } catch {
                        return [event.id, null] as const;
                    }
                }),
            );
            const countsByEventId = new Map(registrationCounts);
            return {
                ...result,
                items: eventsWithOrganizers.map((event) => {
                    const attendees = countsByEventId.get(event.id);
                    return attendees == null ? event : { ...event, attendees };
                }),
            };
        },
        [categoriesById, venuesById],
    );
    const eventsPage = useServerPage(
        fetchEventsPage,
        9,
        categoriesById.size > 0 || !eventsLoading,
    );

    const applyPublicCatalog = useCallback(
        (publicData: PublicDataResponse, preserveAttendees = false) => {
            const mapped = mapCatalogData(publicData);
            setCategoryIds(mapped.categoryIds);
            setCategoriesById(mapped.categoriesById);
            setVenuesById(mapped.venuesById);
            setCategories(mapped.categories);
            setVenues(mapped.venues);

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
                setEvents((previousEvents) => applyResolvedOrganizers(previousEvents, loginById));
            });
            eventsPage.reload();

            return mapped;
        },
        [eventsPage.reload],
    );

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
                    flash(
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
    }, [flash, applyPublicCatalog]);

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

    return {
        events,
        setEvents,
        eventsPage,
        eventsLoading,
        eventsError,
        venues,
        categories,
        categoryIds,
        applyPublicCatalog,
        refreshEventAttendees,
    };
}
