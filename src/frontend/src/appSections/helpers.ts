import { loadPublicData } from "../services/api.ts";
import { mapCatalogData } from "../appData.ts";
import { EventRecord } from "../types.ts";

export function formatActionError(prefix: string, error: unknown): string {
    return `${prefix}: ${error instanceof Error ? error.message : "Request failed."}`;
}

export async function reloadPublicEvents(
    onEventsUpdated: (events: EventRecord[]) => void,
): Promise<void> {
    const publicData = await loadPublicData();
    onEventsUpdated(mapCatalogData(publicData).events);
}
