import type { EventRecord, VenueRecord, CategoryRecord, BackendCategory, BackendVenue, PublicDataResponse, EventReview } from "../../../entities/catalog/index.ts";
import type { AuthenticatedUser } from "../../../entities/user/index.ts";
import { useState, useCallback, useEffect } from "react";
import type { PageParams } from "../../../shared/api/types.ts";
import { getEventsPage, mapCatalogData, loadPublicData, getEventCommentsPage, getEventReviewsPage } from "../../../entities/catalog/index.ts";
import { resolveUserLogins } from "../../../entities/user/index.ts";
import { getEventRegistrationCount } from "../../../entities/registration/index.ts";
import { useServerPage } from "../../../shared/api/useServerPage.ts";
import { getErrorMessage } from "../../../shared/lib/errors.ts";
import { submitEventComment, submitEventRating, updateComment, updateEventReview, deleteComment } from "../api/feedbackApi.ts";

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
    selectedEventId: string | null;
    user: AuthenticatedUser | null;
    registeredIds: string[];
    currentTime: number;
}

export function useCatalogData({
    flash,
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
    const [categoriesById, setCategoriesById] = useState<
        Map<number, BackendCategory>
    >(new Map());
    const [venuesById, setVenuesById] = useState<
        Map<number, BackendVenue>
    >(new Map());
    const [categoryIds, setCategoryIds] = useState<Record<string, number>>({});
    const [ratingReloadTick, setRatingReloadTick] = useState(0);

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

    const commentsFetcher = useCallback(
        async (params: PageParams) => {
            const result = await getEventCommentsPage(selectedEventId!, params);
            const loginById = await resolveUserLogins(
                result.items.map((comment) => comment.authorId),
            );
            return {
                ...result,
                items: result.items.map((comment): EventReview => ({
                    id: `comment-${comment.id}`,
                    commentId: comment.id,
                    comment: comment.body,
                    rating: null,
                    authorId: comment.authorId,
                    author: comment.authorId === user?.id
                        ? user.login
                        : loginById.get(comment.authorId) ?? "Attendee",
                })),
            };
        },
        [selectedEventId, user],
    );
    const commentsPage = useServerPage(
        commentsFetcher,
        5,
        Boolean(selectedEventId),
    );

    const reviewsFetcher = useCallback(
        async (params: PageParams) => {
            const result = await getEventReviewsPage(selectedEventId!, params);
            const loginById = await resolveUserLogins(
                result.items.map((review) => review.authorId),
            );
            return {
                ...result,
                items: result.items.map((review): EventReview => ({
                    id: `review-${review.id}`,
                    reviewId: review.id,
                    rating: review.rating,
                    comment: "",
                    commentId: null,
                    authorId: review.authorId,
                    author: review.authorId === user?.id
                        ? user.login
                        : loginById.get(review.authorId) ?? "Attendee",
                })),
            };
        },
        [selectedEventId, user],
    );
    const reviewsPage = useServerPage(
        reviewsFetcher,
        5,
        Boolean(selectedEventId),
    );

    useEffect(() => {
        if (!selectedEventId) return;
        if (commentsPage.error) {
            flash(`Could not load event comments: ${commentsPage.error}`);
        }
    }, [commentsPage.error, flash, selectedEventId]);

    useEffect(() => {
        if (!selectedEventId) return;
        if (reviewsPage.error) {
            flash(`Could not load event reviews: ${reviewsPage.error}`);
        }
    }, [reviewsPage.error, flash, selectedEventId]);

    const loadOverallEventRating = useCallback(async (eventId: string) => {
        const pageSize = 100;
        const firstPage = await getEventReviewsPage(eventId, {
            page: 1,
            pageSize,
        });
        const ratings = firstPage.items.map((review) => review.rating);
        for (let page = 2; page <= firstPage.totalPages; page++) {
            const result = await getEventReviewsPage(eventId, {
                page,
                pageSize,
            });
            ratings.push(...result.items.map((review) => review.rating));
        }
        return ratings.length === 0 ? null : ratings.reduce((total, rating) => total + rating, 0) /
            ratings.length;
    }, []);

    useEffect(() => {
        if (!selectedEventId) return;
        let active = true;
        loadOverallEventRating(selectedEventId)
            .then((rating) => {
                if (!active) return;
                setEvents((previousEvents) =>
                    previousEvents.map((event) =>
                        event.id === selectedEventId ? { ...event, rating } : event
                    )
                );
            })
            .catch((error: unknown) => {
                if (active) {
                    flash(
                        `Could not load event rating: ${getErrorMessage(error)}`,
                    );
                }
            });
        return () => {
            active = false;
        };
    }, [flash, loadOverallEventRating, ratingReloadTick, selectedEventId]);

    async function submitEventReview(
        eventId: string,
        rating: number,
        comment: string,
    ) {
        if (!registeredIds.includes(eventId)) return;
        const event = events.find((item) => item.id === eventId);
        if (!event || new Date(event.end).getTime() >= currentTime) return;

        try {
            await Promise.all([
                submitEventComment(eventId, comment),
                submitEventRating(eventId, rating),
            ]);
            commentsPage.reload();
            reviewsPage.reload();
            setRatingReloadTick((tick) => tick + 1);
            flash("Your rating and comment have been posted.");
        } catch (error) {
            commentsPage.reload();
            reviewsPage.reload();
            setRatingReloadTick((tick) => tick + 1);
            flash(`Could not save your review: ${getErrorMessage(error)}`);
        }
    }

    async function editEventComment(commentId: number, body: string) {
        try {
            await updateComment(commentId, body);
            commentsPage.reload();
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
            reviewsPage.reload();
            setRatingReloadTick((tick) => tick + 1);
            flash("Rating updated.");
        } catch (error) {
            flash(
                `Could not update rating: ${getErrorMessage(error)}`,
            );
        }
    }

    async function removeEventReview(eventId: string, reviewId: string) {
        const commentId = selectedEventId === eventId
            ? commentsPage.items.find((review) => review.id === reviewId)
                ?.commentId
            : null;
        if (commentId == null) return;
        try {
            await deleteComment(commentId);
            commentsPage.reload();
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
        eventsPage,
        eventsLoading,
        eventsError,
        venues,
        categories,
        categoryIds,
        applyPublicCatalog,
        refreshEventAttendees,
        commentsPage,
        reviewsPage,
        currentTime,
        submitEventReview,
        removeEventReview,
        editEventComment,
        editEventReview,
    };
}
