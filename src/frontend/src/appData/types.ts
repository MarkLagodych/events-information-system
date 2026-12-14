import {
    getEventFeedback,
    getMySuggestionRequests,
    loadModerationQueue,
    loadPublicData,
} from "../services/api.ts";

export type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;
export type ModerationQueueResponse = Awaited<
    ReturnType<typeof loadModerationQueue>
>;
export type MySuggestionRequestsResponse = Awaited<
    ReturnType<typeof getMySuggestionRequests>
>;
export type EventFeedbackResponse = Awaited<ReturnType<typeof getEventFeedback>>;
