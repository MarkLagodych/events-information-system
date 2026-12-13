import { useState } from "react";
import { formatEventDate } from "../services/eventMapper.ts";
import type { EventRecord } from "../types.ts";
import {
    buttonPrimary,
    buttonSecondary,
    cardClass,
    Field,
    inputClass,
} from "./ui.tsx";

export function Info(
    { title, value }: { title: string; value: string | number },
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

export function EventDetail(
    {
        event,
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
    const eventEnded = currentTime > 0 &&
        new Date(event.end).getTime() < currentTime;
    const eventFull = event.capacity != null &&
        event.attendees >= event.capacity;
    const fill = event.capacity != null && event.capacity > 0
        ? Math.min(100, Math.round(event.attendees / event.capacity * 100))
        : 0;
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
                            {event.capacity == null
                                ? "Unlimited"
                                : `${event.attendees} / ${event.capacity}`}
                        </p>
                        {event.capacity != null && (
                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-600"
                                    style={{ width: `${fill}%` }}
                                />
                            </div>
                        )}
                        <p className="mt-2 text-sm text-slate-500">
                            {event.capacity == null
                                ? `${event.attendees} registered · Unlimited capacity`
                                : `${
                                    Math.max(
                                        0,
                                        event.capacity - event.attendees,
                                    )
                                } spots available`}
                        </p>
                    </div>
                    <div className={`${cardClass} space-y-3 p-6`}>
                        <button
                            onClick={onRegister}
                            disabled={paymentPending ||
                                new Date(event.start).getTime() <=
                                    currentTime ||
                                (!registered && eventFull)}
                            className={`${buttonPrimary} w-full`}
                        >
                            {registered
                                ? "Unregister"
                                : paymentPending
                                ? "Payment pending"
                                : new Date(event.start).getTime() <= currentTime
                                ? "Registration closed"
                                : eventFull
                                ? "Sold Out"
                                : "Register for event"}
                        </button>
                    </div>
                    <div className={`${cardClass} p-6`}>
                        <h3 className="font-black">Comments and Ratings</h3>
                        {registered && eventEnded && (
                            <form
                                onSubmit={(formEvent) => {
                                    formEvent.preventDefault();
                                    if (!reviewComment.trim()) return;
                                    onSubmitReview(
                                        Number(reviewRating),
                                        reviewComment.trim(),
                                    );
                                    setReviewComment("");
                                }}
                                className="mt-4 space-y-3"
                            >
                                <Field label="Your rating">
                                    <select
                                        value={reviewRating}
                                        onChange={(formEvent) =>
                                            setReviewRating(
                                                formEvent.target.value,
                                            )}
                                        className={inputClass}
                                    >
                                        <option value="5">5 stars</option>
                                        <option value="4">4 stars</option>
                                        <option value="3">3 stars</option>
                                        <option value="2">2 stars</option>
                                        <option value="1">1 star</option>
                                    </select>
                                </Field>
                                <Field label="Comment">
                                    <textarea
                                        required
                                        value={reviewComment}
                                        onChange={(formEvent) =>
                                            setReviewComment(
                                                formEvent.target.value,
                                            )}
                                        className={`${inputClass} min-h-24`}
                                    />
                                </Field>
                                <button className={buttonPrimary}>
                                    Post Review
                                </button>
                            </form>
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
                        <div className="mt-4 space-y-3">
                            {event.reviews.map((review) => (
                                <article
                                    key={review.id}
                                    className="rounded-xl bg-slate-50 p-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <strong>{review.author}</strong>
                                        {review.rating != null && (
                                            <span className="text-sm font-bold text-amber-600">
                                                ★ {review.rating}/5
                                            </span>
                                        )}
                                    </div>
                                    {review.comment && (
                                        <p className="mt-2 text-sm text-slate-700">
                                            {review.comment}
                                        </p>
                                    )}
                                    {review.authorId === currentUserId &&
                                        review.reviewId != null &&
                                        (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const value = window.prompt(
                                                        "Edit rating (1-5)",
                                                        String(
                                                            review.rating ?? 5,
                                                        ),
                                                    );
                                                    const rating = Number(
                                                        value,
                                                    );
                                                    if (
                                                        value != null &&
                                                        rating >= 1 &&
                                                        rating <= 5
                                                    ) {
                                                        onEditReview(
                                                            review.reviewId!,
                                                            rating,
                                                        );
                                                    }
                                                }}
                                                className={`${buttonSecondary} mt-3`}
                                            >
                                                Edit Rating
                                            </button>
                                        )}
                                    {(canModerate ||
                                        review.authorId === currentUserId) &&
                                        review.commentId != null && (
                                        <div className="mt-3 flex gap-2">
                                            {review.authorId ===
                                                    currentUserId && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const body = window
                                                            .prompt(
                                                                "Edit comment",
                                                                review.comment,
                                                            );
                                                        if (
                                                            body != null &&
                                                            body.trim()
                                                        ) {
                                                            onEditComment(
                                                                review
                                                                    .commentId!,
                                                                body.trim(),
                                                            );
                                                        }
                                                    }}
                                                    className={buttonSecondary}
                                                >
                                                    Edit Comment
                                                </button>
                                            )}
                                            <button
                                                onClick={() =>
                                                    onRemoveReview(review.id)}
                                                className={buttonSecondary}
                                            >
                                                Remove Comment
                                            </button>
                                        </div>
                                    )}
                                </article>
                            ))}
                            {event.reviews.length === 0 && (
                                <p className="mt-3 text-sm text-slate-500">
                                    No reviews yet.
                                </p>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
