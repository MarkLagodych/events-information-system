import { useCallback, useEffect, useEffectEvent, useState } from "react";
import {
    deleteComment,
    getEventFeedback,
    getEventRegistrationCount,
    loadPublicData,
    submitEventComment,
    submitEventRating,
    updateComment,
    updateEventReview,
} from "../services/api.ts";
import { AuthenticatedUser, CategoryRecord, EventRecord, VenueRecord } from "../types.ts";
import { getErrorMessage, resolveUserLogins } from "./helpers.ts";
import { mapCatalogData, mapEventFeedback } from "./catalogMappers.ts";
import { PublicDataResponse } from "./types.ts";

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

interface UseCatalogDataParams {
    flash: (message: string) => void;
    isRegistered: boolean;
    canModerate: boolean;
    page: string;
    selectedEventId: string | null;
    user: AuthenticatedUser | null;
    registeredIds: string[];
    currentTime: number;
}

export function useCatalogData({
    flash,
    isRegistered,
    canModerate,
    page,
    selectedEventId,
    user,
    registeredIds,
    currentTime,
}: UseCatalogDataParams) {
    const [events, setEvents] = useState<EventRecord[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");
    const [venues, setVenues] = useState<VenueRecord[]>([]);
    const [categories, setCategories] = useState<CategoryRecord[]>([]);
    const [categoryIds, setCategoryIds] = useState<Record<string, number>>({});

    const applyPublicCatalog = useCallback(
        (publicData: PublicDataResponse, preserveAttendees = false) => {
            const mapped = mapCatalogData(publicData);
            setCategoryIds(mapped.categoryIds);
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

            return mapped;
        },
        [],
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

    const loadAttendees = useEffectEvent(() => {
        void refreshEventAttendees(events.map((event) => event.id)).catch(
            (error: Error) => {
                flash(`Could not load attendee counts: ${error.message}`);
            },
        );
    });
    // The following effect updates the event array.
    // Avoid infinite loops by running the effect only when the actual event IDs change,
    // i.e. when eventIdsKey changes.
    const eventIdsKey = events.map((event) => event.id).sort().join(",");
    useEffect(() => {
        if (eventIdsKey === "") return;
        loadAttendees();
    }, [isRegistered, canModerate, eventIdsKey, page]);

    const refreshEventFeedback = useCallback(
        async (eventId: string) => {
            const response = await getEventFeedback(eventId);
            const loginById = await resolveUserLogins([
                ...response.comments.map((comment) => comment.authorId),
                ...response.reviews.map((review) => review.authorId),
            ]);
            const { feedback, rating } = mapEventFeedback(
                response,
                user,
                loginById,
            );
            setEvents((prev) =>
                prev.map((event) =>
                    event.id === eventId ? { ...event, reviews: feedback, rating } : event
                )
            );
        },
        [user],
    );

    useEffect(() => {
        if (!selectedEventId) return;
        refreshEventFeedback(selectedEventId).catch((error: Error) => {
            flash(`Could not load event feedback: ${error.message}`);
        });
    }, [selectedEventId, refreshEventFeedback, flash]);

    async function submitEventReview(
        eventId: string,
        rating: number,
        comment: string,
    ) {
        if (!registeredIds.includes(eventId)) return;
        const event = events.find((item) => item.id === eventId);
        if (!event || new Date(event.end).getTime() >= currentTime) return;

        async function refreshAfterSubmitError(originalError: unknown) {
            try {
                await refreshEventFeedback(eventId);
            } catch (refreshError) {
                flash(
                    `Could not save your review or refresh feedback: ${
                        getErrorMessage(refreshError)
                    }`,
                );
                return;
            }
            flash(
                `Could not save your review: ${getErrorMessage(originalError)}`,
            );
        }

        try {
            await Promise.all([
                submitEventComment(eventId, comment),
                submitEventRating(eventId, rating),
            ]);
            await refreshEventFeedback(eventId);
            flash("Your rating and comment have been posted.");
        } catch (error) {
            await refreshAfterSubmitError(error);
        }
    }

    async function editEventComment(commentId: number, body: string) {
        try {
            await updateComment(commentId, body);
            if (selectedEventId) await refreshEventFeedback(selectedEventId);
            flash("Comment updated.");
        } catch (error) {
            flash(
                `Could not update comment: ${getErrorMessage(error)}`,
            );
        }
    }

    async function editEventReview(reviewId: number, rating: number) {
        try {
            await updateEventReview(reviewId, rating);
            if (selectedEventId) await refreshEventFeedback(selectedEventId);
            flash("Rating updated.");
        } catch (error) {
            flash(
                `Could not update rating: ${getErrorMessage(error)}`,
            );
        }
    }

    async function removeEventReview(eventId: string, reviewId: string) {
        const commentId = events
            .find((item) => item.id === eventId)
            ?.reviews.find((review) => review.id === reviewId)?.commentId;
        if (commentId == null) return;
        try {
            await deleteComment(commentId);
            await refreshEventFeedback(eventId);
            flash("Comment removed.");
        } catch (error) {
            flash(
                `Could not remove comment: ${getErrorMessage(error)}`,
            );
        }
    }

    return {
        events,
        setEvents,
        eventsLoading,
        eventsError,
        venues,
        categories,
        categoryIds,
        applyPublicCatalog,
        refreshEventAttendees,
        currentTime,
        submitEventReview,
        removeEventReview,
        editEventComment,
        editEventReview,
    };
}
