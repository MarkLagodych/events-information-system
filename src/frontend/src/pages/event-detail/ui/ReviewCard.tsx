import { UserLink } from "../../../entities/user";
import type { EventReview } from "../../../entities/catalog";
import { Button } from "../../../shared/ui/atoms/Button";
import { buttonSecondary } from "../../../shared/ui/styles";
import type { FeedbackActions, FeedbackViewer } from "../model/feedback";

export function ReviewCard(
    { review, viewer, actions }: {
        review: EventReview;
        viewer: FeedbackViewer;
        actions: FeedbackActions;
    },
) {
    const { currentUserId, canModerate } = viewer;
    const { onRemoveReview, onEditComment, onEditReview } = actions;
    const isAuthor = review.authorId === currentUserId;

    const canEditRating = isAuthor && review.reviewId != null;

    function editRating() {
        if (review.reviewId == null) return;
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
            onEditReview(review.reviewId, rating);
        }
    }

    function editComment() {
        if (review.commentId == null) return;
        const body = window.prompt(
            "Edit comment",
            review.comment,
        );
        if (body != null && body.trim()) {
            onEditComment(
                review.commentId,
                body.trim(),
            );
        }
    }

    return (
        <article className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
                <UserLink id={review.authorId} name={review.author} />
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
