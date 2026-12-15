import { loadPublicData } from "./catalogApi";
import { getEventFeedback } from "./feedbackApi";

export type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;

export type EventFeedbackResponse = Awaited<ReturnType<typeof getEventFeedback>>;
