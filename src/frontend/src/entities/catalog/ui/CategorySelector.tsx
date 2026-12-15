import { useState } from "react";
import { Select } from "../../../shared/ui/atoms/Select";
import { Button } from "../../../shared/ui/atoms/Button";
import type { CategoryRecord } from "../model/types";

type DisplayType = "select" | "selectParent" | "filter";

interface CategorySelectorProps {
    onSelect: (category: CategoryRecord | null) => void;
    categoriesById: Map<number, CategoryRecord>;
    displayType: DisplayType;
    selectedId?: number | null;
    disabled?: boolean;
}

function getSelectedPath(
    category: CategoryRecord | null,
    categoriesById: Map<number, CategoryRecord>,
): CategoryRecord[] {
    const path: CategoryRecord[] = [];
    const visited = new Set<number>();
    let current = category;

    while (current && !visited.has(current.id)) {
        path.unshift(current);
        visited.add(current.id);
        current = current.parent == null
            ? null
            : categoriesById.get(current.parent) ?? null;
    }

    return path;
}

function getPlaceholder(displayType: DisplayType, hasParent: boolean): string {
    switch (displayType) {
        case "filter":
            return hasParent ? "All subcategories" : "All categories";
        case "select":
            return hasParent ? "Choose a subcategory (optional)" : "Choose a category";
        case "selectParent":
            return hasParent
                ? "Choose a subcategory (optional)"
                : "Choose a parent category (optional)";
    }
}

export function CategorySelector({
    onSelect,
    categoriesById,
    displayType,
    selectedId,
    disabled = false,
}: CategorySelectorProps) {
    const [internalId, setInternalId] = useState<number | null>(null);
    const currentId = selectedId === undefined ? internalId : selectedId;
    const current = currentId == null ? null : categoriesById.get(currentId) ?? null;
    const selectedPath = getSelectedPath(current, categoriesById);
    const options = [...categoriesById.values()].filter(
        (category) => category.parent === (current?.id ?? null),
    );

    function selectCategory(category: CategoryRecord | null) {
        if (selectedId === undefined) {
            setInternalId(category?.id ?? null);
        }
        onSelect(category);
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {selectedPath.map((category) => (
                <span key={category.id} className="break-words">
                    {category.name + " / "}
                </span>
            ))}
            <div className="flex min-w-0 flex-row gap-2">
                {(displayType === "filter" || options.length > 0) && (
                    <Select
                        disabled={disabled}
                        value=""
                        onChange={(event) => {
                            const value = event.target.value;
                            const category = value === ""
                                ? null
                                : categoriesById.get(Number(value)) ?? null;
                            selectCategory(category);
                        }}
                    >
                        <option value="">{getPlaceholder(displayType, current !== null)}</option>
                        {options.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </Select>
                )}
                <Button
                    type="button"
                    variant="secondary"
                    disabled={disabled}
                    onClick={() => selectCategory(null)}
                >
                    Clear
                </Button>
            </div>
        </div>
    );
}
