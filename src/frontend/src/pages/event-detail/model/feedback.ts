import type { EventFeedbackPage } from "../../../entities/catalog";

export interface FeedbackViewer {
    currentUserId?: string;
    canModerate: boolean;
}

export interface FeedbackActions {
    onRemoveReview: (reviewId: string) => void;
    onEditComment: (commentId: number, body: string) => void;
    onEditReview: (reviewId: number, rating: number) => void;
}

export interface EventFeedback extends FeedbackActions {
    commentsPage: EventFeedbackPage;
    reviewsPage: EventFeedbackPage;
    onSubmitReview: (rating: number, comment: string) => void;
}
