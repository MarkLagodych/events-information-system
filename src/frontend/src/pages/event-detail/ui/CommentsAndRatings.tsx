import { useState } from "react";
import type { SubmitEvent } from "react";
import type { EventFeedbackPage } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import type { EventFeedback, FeedbackActions, FeedbackViewer } from "../model/feedback";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";

function ReviewList({ page, emptyMessage, viewer, actions }: {
    page: EventFeedbackPage;
    emptyMessage: string;
    viewer: FeedbackViewer;
    actions: FeedbackActions;
}) {
    const { items: reviews, loading, error } = page;
    return (
        <div className="mt-4 space-y-3">
            {reviews.map((review) => (
                <ReviewCard
                    key={review.id}
                    review={review}
                    viewer={viewer}
                    actions={actions}
                />
            ))}
            {error && <p role="alert" className="text-red-700">{error}</p>}
            {!error && reviews.length === 0 && (
                <p className="mt-3 text-sm text-slate-500">
                    {loading ? "Loading..." : emptyMessage}
                </p>
            )}
        </div>
    );
}

function FeedbackSection({ title, page, emptyMessage, viewer, actions }: {
    title: string;
    page: EventFeedbackPage;
    emptyMessage: string;
    viewer: FeedbackViewer;
    actions: FeedbackActions;
}) {
    return (
        <section className="mt-6 border-t border-slate-200 pt-5">
            <h4 className="font-bold">{title}</h4>
            <ReviewList page={page} emptyMessage={emptyMessage} viewer={viewer} actions={actions} />
            <PaginationControls pagination={page} />
        </section>
    );
}

export function CommentsAndRatings({ registered, eventEnded, feedback, viewer }: {
    registered: boolean;
    eventEnded: boolean;
    feedback: EventFeedback;
    viewer: FeedbackViewer;
}) {
    const [reviewRating, setReviewRating] = useState("5");
    const [reviewComment, setReviewComment] = useState("");

    function submitReview(formEvent: SubmitEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        if (!reviewComment.trim()) return;
        feedback.onSubmitReview(
            Number(reviewRating),
            reviewComment.trim(),
        );
        setReviewComment("");
    }

    return (
        <div className={`${cardClass} p-6`}>
            <h3 className="font-black">Comments and Ratings</h3>
            {registered && eventEnded && (
                <ReviewForm
                    rating={reviewRating}
                    comment={reviewComment}
                    onRatingChange={setReviewRating}
                    onCommentChange={setReviewComment}
                    onSubmit={submitReview}
                />
            )}
            {!eventEnded && (
                <p className="mt-2 text-sm text-slate-500">
                    Reviews open after the event ends.
                </p>
            )}
            {eventEnded && !registered && (
                <p className="mt-2 text-sm text-slate-500">
                    Only registered attendees can leave a review.
                </p>
            )}
            <FeedbackSection
                title="Comments"
                page={feedback.commentsPage}
                emptyMessage="No comments yet."
                viewer={viewer}
                actions={feedback}
            />
            <FeedbackSection
                title="Ratings"
                page={feedback.reviewsPage}
                emptyMessage="No ratings yet."
                viewer={viewer}
                actions={feedback}
            />
        </div>
    );
}
