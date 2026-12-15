import type { PublicDataResponse, EventRecord } from "../../../entities/catalog/index.ts";
import { mapCatalogData, loadPublicData, toEventRecord, indexCatalogLookups } from "../../../entities/catalog/index.ts";
import { useState, useCallback, useEffect } from "react";
import type { Suggestion, PendingSuggestion, SuggestionDraft } from "../../../entities/suggestion/index.ts";
import { loadModerationQueue, getMySuggestionRequests, getMyEventRequests, createVenueRequest, createCategoryRequest } from "../api/moderationApi.ts";
import { mapModerationSuggestions, mapMySuggestions } from "../lib/suggestionMappers.ts";
import { getErrorMessage } from "../../../shared/lib/errors.ts";

interface UseModerationAndSuggestionsParams {
    canModerate: boolean;
    isRegistered: boolean;
    isUser: boolean;
    page: string;
    categoryIds: Record<string, number>;
    applyPublicCatalog: (
        publicData: PublicDataResponse,
        preserveAttendees?: boolean,
    ) => ReturnType<typeof mapCatalogData>;
    flash: (message: string) => void;
}

export function useModerationAndSuggestions({
    canModerate,
    isRegistered,
    isUser,
    page,
    categoryIds,
    applyPublicCatalog,
    flash,
}: UseModerationAndSuggestionsParams) {
    const [pendingEvents, setPendingEvents] = useState<EventRecord[]>([]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [mySuggestions, setMySuggestions] = useState<PendingSuggestion[]>([]);
    const [mySuggestionsLoading, setMySuggestionsLoading] = useState(false);
    const [mySuggestionsError, setMySuggestionsError] = useState("");
    const [myEventRequests, setMyEventRequests] = useState<EventRecord[]>([]);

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
            queue.events.map((event) => toEventRecord(event, categoriesById, venuesById)),
        );
        setSuggestions(mapModerationSuggestions(queue, categoryNames));
    }, [applyPublicCatalog]);

    const refreshMySuggestions = useCallback(async () => {
        setMySuggestionsLoading(true);
        setMySuggestionsError("");
        try {
            const requests = await getMySuggestionRequests();
            setMySuggestions(mapMySuggestions(requests, categoryIds));
        } catch (error) {
            const message = getErrorMessage(error);
            setMySuggestionsError(message);
            throw error;
        } finally {
            setMySuggestionsLoading(false);
        }
    }, [categoryIds]);

    const refreshMyEventRequests = useCallback(async () => {
        const [requests, publicData] = await Promise.all([
            getMyEventRequests(),
            loadPublicData(),
        ]);
        const { categoriesById, venuesById } = indexCatalogLookups(publicData);
        setMyEventRequests(
            requests.map((request) => ({
                ...toEventRecord(request, categoriesById, venuesById),
                rejectionReason: request.rejectionReason,
            })),
        );
    }, []);

    useEffect(() => {
        if (canModerate && page === "moderation") {
            refreshModerationData().catch((error: unknown) => {
                flash(
                    `Could not load moderation requests: ${getErrorMessage(error)}`,
                );
            });
        }
    }, [page, canModerate, refreshModerationData, flash]);

    useEffect(() => {
        if (isRegistered && page === "suggest") {
            refreshMySuggestions().catch((error: unknown) => {
                flash(
                    `Could not load your pending suggestions: ${getErrorMessage(error)}`,
                );
            });
        }
    }, [page, isRegistered, refreshMySuggestions, flash]);

    useEffect(() => {
        if (isRegistered && page === "my-events") {
            refreshMyEventRequests().catch((error: unknown) => {
                flash(
                    `Could not load your event requests: ${getErrorMessage(error)}`,
                );
            });
        }
    }, [page, isRegistered, refreshMyEventRequests, flash]);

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
            flash("Request submitted for moderator review.");
            if (isUser) {
                void refreshMySuggestions().catch((error: unknown) => {
                    flash(
                        `Request submitted, but your pending list could not be refreshed: ${getErrorMessage(error)
                        }`,
                    );
                });
            }
        } catch (error) {
            flash(`Could not submit request: ${getErrorMessage(error)}`);
        }
    }

    return {
        pendingEvents,
        suggestions,
        mySuggestions,
        mySuggestionsLoading,
        mySuggestionsError,
        myEventRequests,
        refreshModerationData,
        refreshMyEventRequests,
        submitSuggestion,
    };
}
