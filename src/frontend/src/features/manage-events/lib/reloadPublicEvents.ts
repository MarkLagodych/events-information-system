import type { EventRecord } from "../../../entities/catalog";
import { loadPublicData, mapCatalogData } from "../../../entities/catalog";

export async function reloadPublicEvents(
    onEventsUpdated: (events: EventRecord[]) => void,
): Promise<void> {
    const publicData = await loadPublicData();
    onEventsUpdated(mapCatalogData(publicData).events);
}
