import { RegisteredUsers } from "./RegisteredUsers";
import { getRegistrationStatus } from "../../../entities/catalog";
import type { EventRecord } from "../../../entities/catalog";
import { buttonPrimary, cardClass } from "../../../shared/ui/styles";
import type { EventFeedback, FeedbackViewer } from "../model/feedback";
import { EventSummary } from "./EventSummary";
import { EventCapacity } from "./EventCapacity";
import { CommentsAndRatings } from "./CommentsAndRatings";

interface RegistrationControl {
    registered: boolean;
    paymentPending: boolean;
    onRegister: () => void;
}

interface EventDetailProps {
    event: EventRecord;
    feedback: EventFeedback;
    viewer: FeedbackViewer;
    registration: RegistrationControl;
    onBack: () => void;
    currentTime: number;
}

export function EventDetail(
    { event, feedback, viewer, registration, onBack, currentTime }: EventDetailProps,
) {
    const { registered, paymentPending, onRegister } = registration;
    const eventEnded = currentTime > 0 &&
        new Date(event.end).getTime() < currentTime;

    const status = getRegistrationStatus(
        event,
        {
            registered,
            paymentPending,
            currentTime,
        },
        "Register for event",
    );

    return (
        <div>
            <button
                onClick={onBack}
                className="mb-5 font-semibold text-emerald-700 hover:underline"
            >
                ⬅️ Back to events
            </button>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <EventSummary event={event} />
                <aside className="space-y-5">
                    <EventCapacity event={event} />
                    {viewer.currentUserId &&
                        (viewer.canModerate ||
                            viewer.currentUserId === event.owner) &&
                        (
                            <RegisteredUsers
                                eventId={event.id}
                                viewerId={viewer.currentUserId}
                                attendeeCount={event.attendees}
                            />
                        )}
                    <div className={`${cardClass} space-y-3 p-6`}>
                        <button
                            onClick={onRegister}
                            disabled={status.disabled}
                            className={`${buttonPrimary} w-full`}
                        >
                            {status.label}
                        </button>
                    </div>
                    <CommentsAndRatings
                        registered={registered}
                        eventEnded={eventEnded}
                        feedback={feedback}
                        viewer={viewer}
                    />
                </aside>
            </div>
        </div>
    );
}
