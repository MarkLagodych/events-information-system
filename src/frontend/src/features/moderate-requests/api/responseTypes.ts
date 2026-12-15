import { getMySuggestionRequests, loadModerationQueue } from "./moderationApi";

export type ModerationQueueResponse = Awaited<
    ReturnType<typeof loadModerationQueue>
>;

export type MySuggestionRequestsResponse = Awaited<
    ReturnType<typeof getMySuggestionRequests>
>;
