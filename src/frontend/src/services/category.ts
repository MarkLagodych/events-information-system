import type { CategoryRecord } from "../types.ts";

export function categoryPath(
    category: CategoryRecord,
    categoriesById: Map<number, CategoryRecord>,
): string {
    const names: string[] = [];
    const visited = new Set<number>();
    let current: CategoryRecord | undefined = category;

    while (current && !visited.has(current.id)) {
        visited.add(current.id);
        names.unshift(current.name);
        current = current.parent == null
            ? undefined
            : categoriesById.get(current.parent);
    }

    return names.join(" / ");
}

export function flattenCategories(
    categories: CategoryRecord[],
): CategoryRecord[] {
    return [...categories].sort((a, b) => a.name.localeCompare(b.name));
}

export function categoryAndDescendantIds(
    category: CategoryRecord,
    categories: CategoryRecord[],
): Set<number> {
    const categoriesById = new Map(categories.map((item) => [item.id, item]));
    const ids = new Set<number>();
    const remaining = [category.id];

    while (remaining.length > 0) {
        const id = remaining.pop();
        if (id == null || ids.has(id)) continue;

        ids.add(id);
        const current = categoriesById.get(id);
        if (current) remaining.push(...current.children);
    }

    return ids;
}
