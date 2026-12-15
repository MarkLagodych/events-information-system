import type { EventRecord, PublicDataResponse } from "../../../entities/catalog";
import { loadPublicData, mapCatalogData, toEventRecord } from "../../../entities/catalog";
import { useCallback, useEffect, useState } from "react";
import type { PendingSuggestion, Suggestion, SuggestionDraft } from "../../../entities/suggestion";
import {
    createCategoryRequest,
    createVenueRequest,
    getMySuggestionRequests,
    loadModerationQueue,
} from "../api/moderationApi";
import { mapModerationSuggestions, mapMySuggestions } from "../lib/suggestionMappers";
import { getErrorMessage } from "../../../shared/lib/errors";

interface UseModerationAndSuggestionsParams {
    userId: string | undefined;
    canModerate: boolean;
    isRegistered: boolean;
    isUser: boolean;
    page: string;
    categoryIds: Record<string, number>;
    applyPublicCatalog: (
        publicData: PublicDataResponse,
        preserveAttendees?: boolean,
    ) => ReturnType<typeof mapCatalogData>;
}

export function useModerationAndSuggestions({
    userId,
    canModerate,
    isRegistered,
    isUser,
    page,
    categoryIds,
    applyPublicCatalog,
}: UseModerationAndSuggestionsParams) {
    const [pendingEvents, setPendingEvents] = useState<EventRecord[]>([]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [mySuggestions, setMySuggestions] = useState<PendingSuggestion[]>([]);
    const [mySuggestionsLoading, setMySuggestionsLoading] = useState(false);
    const [mySuggestionsError, setMySuggestionsError] = useState("");
    const [suggestionOwner, setSuggestionOwner] = useState<string>();

    const refreshModerationData = useCallback(async () => {
        const [queue, publicData] = await Promise.all([
            loadModerationQueue(),
            loadPublicData(),
        ]);
        const { categoriesById, venuesById, categoryNames } = applyPublicCatalog(
            publicData,
            true,
        );
        setPendingEvents(
            queue.events.map((event) => ({
                ...toEventRecord(
                    event,
                    categoriesById,
                    venuesById,
                ),
                reviewedById: event.reviewedById,
                rejectionReason: event.rejectionReason,
            })),
        );
        setSuggestions(mapModerationSuggestions(queue, categoryNames));
    }, [applyPublicCatalog]);

    const refreshMySuggestions = useCallback(async () => {
        setMySuggestionsLoading(true);
        setMySuggestionsError("");
        try {
            const requests = await getMySuggestionRequests();
            setMySuggestions(mapMySuggestions(requests, categoryIds));
            setSuggestionOwner(userId);
        } catch (error) {
            const message = getErrorMessage(error);
            setMySuggestionsError(message);
            throw error;
        } finally {
            setMySuggestionsLoading(false);
        }
    }, [categoryIds, userId]);

    useEffect(() => {
        if (canModerate && page === "moderation") {
            refreshModerationData().catch((error: unknown) => {
                window.alert(
                    `Could not load moderation requests: ${getErrorMessage(error)}`,
                );
            });
        }
    }, [page, canModerate, refreshModerationData]);

    useEffect(() => {
        if (isRegistered && page === "suggest") {
            refreshMySuggestions().catch((error: unknown) => {
                window.alert(
                    `Could not load your pending suggestions: ${getErrorMessage(error)}`,
                );
            });
        }
    }, [page, isRegistered, refreshMySuggestions]);

    async function sendSuggestionRequest(suggestion: SuggestionDraft) {
        if (suggestion.kind === "venue") {
            await createVenueRequest({
                name: suggestion.name.trim(),
                address: suggestion.address?.trim() ?? "",
                description: suggestion.description?.trim() ?? "",
            });
            return;
        }
        await createCategoryRequest(
            suggestion.name.trim(),
            suggestion.parentId ?? null,
        );
    }

    async function submitSuggestion(suggestion: SuggestionDraft) {
        try {
            await sendSuggestionRequest(suggestion);
            window.alert("Request submitted for moderator review.");
            if (isUser) {
                void refreshMySuggestions().catch((error: unknown) => {
                    window.alert(
                        `Request submitted, but your pending list could not be refreshed: ${
                            getErrorMessage(error)
                        }`,
                    );
                });
            }
        } catch (error) {
            window.alert(`Could not submit request: ${getErrorMessage(error)}`);
        }
    }

    return {
        pendingEvents,
        suggestions,
        mySuggestions: suggestionOwner === userId ? mySuggestions : [],
        mySuggestionsLoading,
        mySuggestionsError,
        refreshModerationData,
        submitSuggestion,
    };
}
