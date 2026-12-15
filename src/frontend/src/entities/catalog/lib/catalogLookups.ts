import type { PublicDataResponse } from "../api/responseTypes.ts";

export function indexCatalogLookups(
    publicData: Pick<PublicDataResponse, "categories" | "venues">,
) {
    return {
        categoriesById: new Map(
            publicData.categories.map((item) => [item.id, item] as const),
        ),
        venuesById: new Map(
            publicData.venues.map((item) => [item.id, item] as const),
        ),
    };
}
