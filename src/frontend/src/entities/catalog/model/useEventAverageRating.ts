import { useQuery } from "@tanstack/react-query";
import { getEventAverageRating } from "../api/feedbackApi";

export function eventAverageRatingQueryKey(eventId: string) {
    return ["event-average-rating", eventId] as const;
}

export function useEventAverageRating(eventId: string, enabled = true) {
    return useQuery({
        queryKey: eventAverageRatingQueryKey(eventId),
        queryFn: () => getEventAverageRating(eventId),
        enabled: enabled && Boolean(eventId),
    });
}
