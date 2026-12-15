import { loadModerationQueue, getMySuggestionRequests } from "./moderationApi";

export type ModerationQueueResponse = Awaited<
    ReturnType<typeof loadModerationQueue>
>;

export type MySuggestionRequestsResponse = Awaited<
    ReturnType<typeof getMySuggestionRequests>
>;
