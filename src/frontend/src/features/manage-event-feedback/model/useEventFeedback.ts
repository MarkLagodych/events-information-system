import { useState, useCallback, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { EventRecord, EventReview } from "../../../entities/catalog";
import { getEventCommentsPage, getEventReviewsPage } from "../../../entities/catalog";
import type { AuthenticatedUser } from "../../../entities/user";
import { resolveUserLogins } from "../../../entities/user";
import type { PageParams } from "../../../shared/api/types";
import { useServerPage } from "../../../shared/api/useServerPage";
import { getErrorMessage } from "../../../shared/lib/errors";
import { submitEventComment, submitEventRating, updateComment, updateEventReview, deleteComment } from "../api/feedbackApi";

async function loadOverallEventRating(eventId: string) {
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
}

interface EventFeedbackParams {
    selectedEventId: string | null;
    user: AuthenticatedUser | null;
    registeredIds: string[];
    events: EventRecord[];
    setEvents: Dispatch<SetStateAction<EventRecord[]>>;
    currentTime: number;
    flash: (message: string) => void;
}

export function useEventFeedback({ selectedEventId, user, registeredIds, events, setEvents, currentTime, flash }: EventFeedbackParams) {
    const [ratingReloadTick, setRatingReloadTick] = useState(0);

    const commentsFetcher = useCallback(
        async (params: PageParams) => {
            if (selectedEventId === null) throw new Error("Event ID is required.");
            const result = await getEventCommentsPage(selectedEventId, params);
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
        `${selectedEventId ?? ""}:${user?.id ?? ""}`,
    );

    const reviewsFetcher = useCallback(
        async (params: PageParams) => {
            if (selectedEventId === null) throw new Error("Event ID is required.");
            const result = await getEventReviewsPage(selectedEventId, params);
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
        `${selectedEventId ?? ""}:${user?.id ?? ""}`,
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
    }, [flash, ratingReloadTick, selectedEventId, setEvents]);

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
        commentsPage,
        reviewsPage,
        submitEventReview,
        removeEventReview,
        editEventComment,
        editEventReview,
    };
}
