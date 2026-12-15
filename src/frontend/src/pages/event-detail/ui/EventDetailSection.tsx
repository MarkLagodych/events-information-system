import type { EventRecord, EventFeedbackPage } from "../../../entities/catalog/index.ts";
import { EventDetail } from "./EventDetail.tsx";

export interface EventDetailSectionProps {
    event: EventRecord;
    commentsPage: EventFeedbackPage;
    reviewsPage: EventFeedbackPage;
    registered: boolean;
    paymentPending: boolean;
    currentTime: number;
    canModerate: boolean;
    currentUserId?: string;
    onBack: () => void;
    onRegister: (event: EventRecord) => void;
    onSubmitReview: (
        eventId: string,
        rating: number,
        comment: string,
    ) => Promise<void>;
    onRemoveReview: (eventId: string, reviewId: string) => Promise<void>;
    onEditComment: (commentId: number, body: string) => Promise<void>;
    onEditReview: (reviewId: number, rating: number) => Promise<void>;
}

export function EventDetailSection({
    event,
    commentsPage,
    reviewsPage,
    registered,
    paymentPending,
    currentTime,
    canModerate,
    currentUserId,
    onBack,
    onRegister,
    onSubmitReview,
    onRemoveReview,
    onEditComment,
    onEditReview,
}: EventDetailSectionProps) {
    return (
        <EventDetail
            event={event}
            commentsPage={commentsPage}
            reviewsPage={reviewsPage}
            registered={registered}
            paymentPending={paymentPending}
            currentTime={currentTime}
            onBack={onBack}
            onRegister={() => onRegister(event)}
            canModerate={canModerate}
            currentUserId={currentUserId}
            onSubmitReview={(rating, comment) => onSubmitReview(event.id, rating, comment)}
            onRemoveReview={(reviewId) => onRemoveReview(event.id, reviewId)}
            onEditComment={onEditComment}
            onEditReview={onEditReview}
        />
    );
}
