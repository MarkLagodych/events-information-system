import { loadPublicData } from "./catalogApi.ts";
import { getEventFeedback } from "./feedbackApi.ts";

export type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;

export type EventFeedbackResponse = Awaited<ReturnType<typeof getEventFeedback>>;
