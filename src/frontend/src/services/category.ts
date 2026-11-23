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

export function flattenCategories(categories: CategoryRecord[]): CategoryRecord[] {
    return [...categories].sort((a, b) => a.name.localeCompare(b.name));
}
