import { useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { EventRecord, EventReview } from "../../../entities/catalog";
import {
    eventAverageRatingQueryKey,
    getEventCommentsPage,
    getEventReviewsPage,
} from "../../../entities/catalog";
import type { AuthenticatedUser } from "../../../entities/user";
import { resolveUserLogins } from "../../../entities/user";
import type { PageParams } from "../../../shared/api/types";
import { useServerPage } from "../../../shared/api/useServerPage";
import { getErrorMessage } from "../../../shared/lib/errors";
import {
    deleteComment,
    submitEventComment,
    submitEventRating,
    updateComment,
    updateEventReview,
} from "../api/feedbackApi";

interface EventFeedbackParams {
    selectedEventId: string | null;
    user: AuthenticatedUser | null;
    registeredIds: string[];
    events: EventRecord[];
    currentTime: number;
}

export function useEventFeedback({
    selectedEventId,
    user,
    registeredIds,
    events,
    currentTime,
}: EventFeedbackParams) {
    const queryClient = useQueryClient();

    function invalidateAverageRating(eventId: string) {
        void queryClient.invalidateQueries({ queryKey: eventAverageRatingQueryKey(eventId) });
    }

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
            window.alert(`Could not load event comments: ${commentsPage.error}`);
        }
    }, [commentsPage.error, selectedEventId]);

    useEffect(() => {
        if (!selectedEventId) return;
        if (reviewsPage.error) {
            window.alert(`Could not load event reviews: ${reviewsPage.error}`);
        }
    }, [reviewsPage.error, selectedEventId]);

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
            invalidateAverageRating(eventId);
            window.alert("Your rating and comment have been posted.");
        } catch (error) {
            commentsPage.reload();
            reviewsPage.reload();
            invalidateAverageRating(eventId);
            window.alert(`Could not save your review: ${getErrorMessage(error)}`);
        }
    }

    async function editEventComment(commentId: number, body: string) {
        try {
            await updateComment(commentId, body);
            commentsPage.reload();
            window.alert("Comment updated.");
        } catch (error) {
            window.alert(
                `Could not update comment: ${getErrorMessage(error)}`,
            );
        }
    }

    async function editEventReview(reviewId: number, rating: number) {
        try {
            await updateEventReview(reviewId, rating);
            reviewsPage.reload();
            if (selectedEventId) invalidateAverageRating(selectedEventId);
            window.alert("Rating updated.");
        } catch (error) {
            window.alert(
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
            window.alert("Comment removed.");
        } catch (error) {
            window.alert(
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
