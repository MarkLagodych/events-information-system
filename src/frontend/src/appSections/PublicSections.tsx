import { AuthPage } from "../pages/AuthPage.tsx";
import { EventDetail } from "../pages/EventDetailPage.tsx";
import { EventFeedbackPage, EventRecord } from "../types.ts";

export interface AuthSectionProps {
    mode: "login" | "register";
    busy: boolean;
    error: string;
    onClearError: () => void;
    onNavigate: (nextPage: string) => void;
    onAuthenticate: (
        mode: "login" | "register",
        credentials: { email: string; login: string; password: string },
    ) => Promise<void>;
}

export function AuthSection({
    mode,
    busy,
    error,
    onClearError,
    onNavigate,
    onAuthenticate,
}: AuthSectionProps) {
    return (
        <AuthPage
            mode={mode}
            busy={busy}
            error={error}
            onModeChange={(nextMode) => {
                onClearError();
                onNavigate(nextMode);
            }}
            onSubmit={(credentials) => onAuthenticate(mode, credentials)}
        />
    );
}

export interface EventDetailSectionProps {
    event: EventRecord;
    commentsPage: EventFeedbackPage;
    reviewsPage: EventFeedbackPage;
    registered: boolean;
    paymentPending: boolean;
    currentTime: number;
    canModerate: boolean;
    currentUserId?: string; // UUID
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
