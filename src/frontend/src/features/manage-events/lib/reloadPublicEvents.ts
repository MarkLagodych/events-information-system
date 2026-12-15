import type { EventRecord } from "../../../entities/catalog/index.ts";
import { loadPublicData, mapCatalogData } from "../../../entities/catalog/index.ts";

export async function reloadPublicEvents(
    onEventsUpdated: (events: EventRecord[]) => void,
): Promise<void> {
    const publicData = await loadPublicData();
    onEventsUpdated(mapCatalogData(publicData).events);
}
