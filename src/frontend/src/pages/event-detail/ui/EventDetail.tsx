import { Select } from "../../../shared/ui/atoms/Select.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { SubmitEvent } from "react";
import { Field } from "../../../shared/ui/molecules/Field.tsx";
import { inputClass, buttonPrimary, buttonSecondary, cardClass } from "../../../shared/ui/styles.ts";
import type { EventRecord, EventFeedbackPage } from "../../../entities/catalog/index.ts";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination.tsx";
import { useState } from "react";
import { formatEventDate } from "../../../entities/catalog/index.ts";

function Info(
    { title, value }: { title: string; value: string | number; },
) {
    return (
        <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {title}
            </p>
            <p className="mt-1 font-semibold text-slate-800">{value}</p>
        </div>
    );
}

function ReviewForm(
    { rating, comment, onRatingChange, onCommentChange, onSubmit }: {
        rating: string;
        comment: string;
        onRatingChange: (rating: string) => void;
        onCommentChange: (comment: string) => void;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
    },
) {
    return (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <Field label="Your rating">
                <Select
                    value={rating}
                    onChange={(event) => onRatingChange(event.target.value)}
                >
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                    <option value="2">2 stars</option>
                    <option value="1">1 star</option>
                </Select>
            </Field>
            <Field label="Comment">
                <textarea
                    required
                    value={comment}
                    onChange={(event) => onCommentChange(event.target.value)}
                    className={`${inputClass} min-h-24`}
                />
            </Field>
            <Button variant="primary">Post Review</Button>
        </form>
    );
}

function ReviewCard(
    { review, currentUserId, canModerate, onRemoveReview, onEditComment, onEditReview }: {
        review: EventRecord["reviews"][number];
        currentUserId?: string;
        canModerate: boolean;
        onRemoveReview: (reviewId: string) => void;
        onEditComment: (commentId: number, body: string) => void;
        onEditReview: (reviewId: number, rating: number) => void;
    },
) {
    const isAuthor = review.authorId === currentUserId;

    const canEditRating = isAuthor && review.reviewId != null;

    function editRating() {
        const value = window.prompt(
            "Edit rating (1-5)",
            String(review.rating ?? 5),
        );
        const rating = Number(value);
        if (
            value != null &&
            rating >= 1 &&
            rating <= 5
        ) {
            onEditReview(review.reviewId!, rating);
        }
    }

    function editComment() {
        const body = window.prompt(
            "Edit comment",
            review.comment,
        );
        if (body != null && body.trim()) {
            onEditComment(
                review.commentId!,
                body.trim(),
            );
        }
    }

    return (
        <article className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
                <strong>{review.author}</strong>
                {review.rating != null && (
                    <span className="text-sm font-bold text-amber-600">
                        ★ {review.rating}/5
                    </span>
                )}
            </div>
            {review.comment && <p className="mt-2 text-sm text-slate-700">{review.comment}</p>}
            {canEditRating &&
                (
                    <button
                        type="button"
                        onClick={editRating}
                        className={`${buttonSecondary} mt-3`}
                    >
                        Edit Rating
                    </button>
                )}
            {(canModerate || isAuthor) && review.commentId != null && (
                <div className="mt-3 flex gap-2">
                    {isAuthor && (
                        <Button
                            type="button"
                            onClick={editComment}
                            variant="secondary"
                        >
                            Edit Comment
                        </Button>
                    )}
                    <Button
                        onClick={() => onRemoveReview(review.id)}
                        variant="secondary"
                    >
                        Remove Comment
                    </Button>
                </div>
            )}
        </article>
    );
}

function ReviewList(
    {
        reviews,
        loading,
        emptyMessage,
        currentUserId,
        canModerate,
        onRemoveReview,
        onEditComment,
        onEditReview,
    }: {
        reviews: EventRecord["reviews"];
        loading: boolean;
        emptyMessage: string;
        currentUserId?: string;
        canModerate: boolean;
        onRemoveReview: (reviewId: string) => void;
        onEditComment: (commentId: number, body: string) => void;
        onEditReview: (reviewId: number, rating: number) => void;
    },
) {
    return (
        <div className="mt-4 space-y-3">
            {reviews.map((review) => (
                <ReviewCard
                    key={review.id}
                    review={review}
                    currentUserId={currentUserId}
                    canModerate={canModerate}
                    onRemoveReview={onRemoveReview}
                    onEditComment={onEditComment}
                    onEditReview={onEditReview}
                />
            ))}
            {reviews.length === 0 && (
                <p className="mt-3 text-sm text-slate-500">
                    {loading ? "Loading..." : emptyMessage}
                </p>
            )}
        </div>
    );
}

function CommentsAndRatings(
    {
        registered,
        eventEnded,
        reviewRating,
        reviewComment,
        onRatingChange,
        onCommentChange,
        onSubmit,
        commentsPage,
        reviewsPage,
        currentUserId,
        canModerate,
        onRemoveReview,
        onEditComment,
        onEditReview,
    }: {
        registered: boolean;
        eventEnded: boolean;
        reviewRating: string;
        reviewComment: string;
        onRatingChange: (rating: string) => void;
        onCommentChange: (comment: string) => void;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
        commentsPage: EventFeedbackPage;
        reviewsPage: EventFeedbackPage;
        currentUserId?: string;
        canModerate: boolean;
        onRemoveReview: (reviewId: string) => void;
        onEditComment: (commentId: number, body: string) => void;
        onEditReview: (reviewId: number, rating: number) => void;
    },
) {
    return (
        <div className={`${cardClass} p-6`}>
            <h3 className="font-black">Comments and Ratings</h3>
            {registered && eventEnded && (
                <ReviewForm
                    rating={reviewRating}
                    comment={reviewComment}
                    onRatingChange={onRatingChange}
                    onCommentChange={onCommentChange}
                    onSubmit={onSubmit}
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
            <section className="mt-6 border-t border-slate-200 pt-5">
                <h4 className="font-bold">Comments</h4>
                <ReviewList
                    reviews={commentsPage.items}
                    loading={commentsPage.loading}
                    emptyMessage="No comments yet."
                    currentUserId={currentUserId}
                    canModerate={canModerate}
                    onRemoveReview={onRemoveReview}
                    onEditComment={onEditComment}
                    onEditReview={onEditReview}
                />
                <PaginationControls
                    currentPage={commentsPage.page}
                    totalPages={commentsPage.totalPages}
                    totalItems={commentsPage.totalItems}
                    onPageChange={commentsPage.setPage}
                />
            </section>
            <section className="mt-6 border-t border-slate-200 pt-5">
                <h4 className="font-bold">Ratings</h4>
                <ReviewList
                    reviews={reviewsPage.items}
                    loading={reviewsPage.loading}
                    emptyMessage="No ratings yet."
                    currentUserId={currentUserId}
                    canModerate={canModerate}
                    onRemoveReview={onRemoveReview}
                    onEditComment={onEditComment}
                    onEditReview={onEditReview}
                />
                <PaginationControls
                    currentPage={reviewsPage.page}
                    totalPages={reviewsPage.totalPages}
                    totalItems={reviewsPage.totalItems}
                    onPageChange={reviewsPage.setPage}
                />
            </section>
        </div>
    );
}

export function EventDetail(
    {
        event,
        commentsPage,
        reviewsPage,
        registered,
        paymentPending,
        onBack,
        onRegister,
        canModerate,
        currentUserId,
        onSubmitReview,
        onRemoveReview,
        onEditComment,
        onEditReview,
        currentTime,
    }: {
        event: EventRecord;
        commentsPage: EventFeedbackPage;
        reviewsPage: EventFeedbackPage;
        registered: boolean;
        paymentPending: boolean;
        onBack: () => void;
        onRegister: () => void;
        canModerate: boolean;
        currentUserId?: string;
        onSubmitReview: (rating: number, comment: string) => void;
        onRemoveReview: (reviewId: string) => void;
        onEditComment: (commentId: number, body: string) => void;
        onEditReview: (reviewId: number, rating: number) => void;
        currentTime: number;
    },
) {
    const [reviewRating, setReviewRating] = useState("5");
    const [reviewComment, setReviewComment] = useState("");

    function submitReview(formEvent: SubmitEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        if (!reviewComment.trim()) return;
        onSubmitReview(
            Number(reviewRating),
            reviewComment.trim(),
        );
        setReviewComment("");
    }

    const eventEnded = currentTime > 0 &&
        new Date(event.end).getTime() < currentTime;

    const eventFull = event.capacity !== null &&
        event.attendees >= event.capacity;

    const fillPercents = event.capacity !== null && event.capacity > 0
        ? Math.min(100, Math.floor(event.attendees / event.capacity * 100))
        : 0;

    const capacityText = event.capacity === null
        ? "Unlimited"
        : `${event.attendees} / ${event.capacity}`;

    const freeSpotsText = event.capacity == null
        ? `${event.attendees} registered · Unlimited capacity`
        : `${Math.max(
            0,
            event.capacity - event.attendees,
        )
        } spots available`;

    const isRegistrationButtonDisabled = paymentPending ||
        new Date(event.start).getTime() <=
        currentTime ||
        (!registered && eventFull);

    const registrationButtonText = registered
        ? "Unregister"
        : paymentPending
            ? "Payment pending"
            : new Date(event.start).getTime() <= currentTime
                ? "Registration closed"
                : eventFull
                    ? "Sold Out"
                    : "Register for event";

    return (
        <div>
            <button
                onClick={onBack}
                className="mb-5 font-semibold text-emerald-700 hover:underline"
            >
                ⬅️ Back to events
            </button>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.category}
                            </span>
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                {event.status}
                            </span>
                        </div>
                        <h1 className="mt-4 text-3xl font-black sm:text-4xl">
                            {event.title}
                        </h1>
                        <p className="mt-5 leading-7 text-slate-600">
                            {event.description}
                        </p>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            <Info title="Event ID" value={event.id} />
                            <Info
                                title="Start"
                                value={formatEventDate(event.start)}
                            />
                            <Info
                                title="End"
                                value={formatEventDate(event.end)}
                            />
                            <Info title="Venue" value={event.venue} />
                            <Info title="Address" value={event.address} />
                            <Info title="Organizer" value={event.organizer} />
                            <Info title="Price" value={event.price} />
                        </div>
                    </div>
                </section>

                <aside className="space-y-5">
                    <div className={`${cardClass} p-6`}>
                        <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                            Capacity
                        </p>
                        <p className="mt-2 text-3xl font-black">
                            {capacityText}
                        </p>
                        {event.capacity != null && (
                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-600"
                                    style={{ width: `${fillPercents}%` }}
                                />
                            </div>
                        )}
                        <p className="mt-2 text-sm text-slate-500">
                            {freeSpotsText}
                        </p>
                    </div>
                    <div className={`${cardClass} space-y-3 p-6`}>
                        <button
                            onClick={onRegister}
                            disabled={isRegistrationButtonDisabled}
                            className={`${buttonPrimary} w-full`}
                        >
                            {registrationButtonText}
                        </button>
                    </div>
                    <CommentsAndRatings
                        registered={registered}
                        eventEnded={eventEnded}
                        reviewRating={reviewRating}
                        reviewComment={reviewComment}
                        onRatingChange={setReviewRating}
                        onCommentChange={setReviewComment}
                        onSubmit={submitReview}
                        commentsPage={commentsPage}
                        reviewsPage={reviewsPage}
                        currentUserId={currentUserId}
                        canModerate={canModerate}
                        onRemoveReview={onRemoveReview}
                        onEditComment={onEditComment}
                        onEditReview={onEditReview}
                    />
                </aside>
            </div>
        </div>
    );
}
