import { loadModerationQueue, getMySuggestionRequests } from "./moderationApi.ts";

export type ModerationQueueResponse = Awaited<
    ReturnType<typeof loadModerationQueue>
>;

export type MySuggestionRequestsResponse = Awaited<
    ReturnType<typeof getMySuggestionRequests>
>;
