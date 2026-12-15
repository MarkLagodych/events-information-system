import type { PublicDataResponse } from "../api/responseTypes.ts";
import type { CategoryRecord, VenueRecord, EventRecord } from "../model/types.ts";
import { categoryPath, flattenCategories } from "./category.ts";
import { indexCatalogLookups } from "./catalogLookups.ts";
import { formatStatus } from "../../../shared/lib/status.ts";
import { toEventRecord } from "./eventMapper.ts";

function buildCategoryHierarchy(
    rawCategories: PublicDataResponse["categories"],
) {
    const childrenByParentId = new Map<number, number[]>();
    for (const item of rawCategories) {
        if (item.parentId == null) continue;

        const children = childrenByParentId.get(item.parentId) ?? [];
        children.push(item.id);
        childrenByParentId.set(item.parentId, children);
    }

    const categoryRecords: CategoryRecord[] = rawCategories.map((item) => ({
        id: item.id,
        name: item.name,
        parent: item.parentId,
        children: childrenByParentId.get(item.id) ?? [],
    }));
    const categoryRecordsById = new Map(
        categoryRecords.map((item) => [item.id, item] as const),
    );
    const categoryNames = new Map(
        categoryRecords.map((item) =>
            [
                item.id,
                categoryPath(item, categoryRecordsById),
            ] as const
        ),
    );
    const categoryIds = Object.fromEntries(
        categoryRecords.map((item) => [
            categoryNames.get(item.id) ?? item.name,
            item.id,
        ]),
    );
    const categories = flattenCategories(categoryRecords);

    return { categoryNames, categoryIds, categories };
}

export function mapCatalogData(publicData: PublicDataResponse) {
    const { categoriesById, venuesById } = indexCatalogLookups(publicData);
    const { categoryNames, categoryIds, categories } = buildCategoryHierarchy(
        publicData.categories,
    );
    const venues: VenueRecord[] = publicData.venues.map((venue) => ({
        ...venue,
        status: formatStatus(venue.status),
    }));
    const events: EventRecord[] = publicData.events.map((event) =>
        toEventRecord(event, categoriesById, venuesById)
    );

    return {
        categoriesById,
        venuesById,
        categoryNames,
        categoryIds,
        categories,
        venues,
        events,
    };
}
