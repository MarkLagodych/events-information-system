import type { ChangeEvent } from "react";
import { Select } from "../../../shared/ui/atoms/Select.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { CategoryRecord } from "../model/types.ts";
import { useState } from "react";

function SelectSubcategory(
    { parentCategory, onSelect, categoriesById, displayType }: {
        parentCategory: CategoryRecord | null;
        onSelect: (category: CategoryRecord | null) => void;
        categoriesById: Map<number, CategoryRecord>;
        displayType: "select" | "selectParent" | "filter";
    },
) {
    function toplevelCategories(): CategoryRecord[] {
        return [...categoriesById.values()].filter((cat) => cat.parent === null);
    }

    const displayIds = parentCategory?.children ??
        toplevelCategories().map((cat) => cat.id);

    function onChange(e: ChangeEvent<HTMLSelectElement>) {
        if (e.target.value === "") {
            onSelect(null);
            return;
        }

        const selectedId = parseInt(e.target.value);

        const selectedCategory = categoriesById.get(selectedId) ?? null;

        if (selectedCategory) {
            onSelect(selectedCategory);
        }
    }

    const getUnsetText = () => {
        switch (displayType) {
            case "filter":
                return parentCategory ? "All subcategories" : "All categories";
            case "select":
                return parentCategory ? "Choose a subcategory (optional)" : "Choose a category";
            case "selectParent":
                return parentCategory
                    ? "Choose a subcategory (optional)"
                    : "Choose a parent category (optional)";
        }
    };

    const avoidEmptyList = ["select", "selectParent"].includes(displayType);

    return (avoidEmptyList && displayIds.length === 0) ? null : (
        <Select
            value={parentCategory?.id ?? ""}
            onChange={onChange}
        >
            <option value="">{getUnsetText()}</option>
            {displayIds.map((childId) => (
                <option key={childId} value={childId}>
                    {categoriesById.get(childId)?.name}
                </option>
            ))}
        </Select>
    );
}

function SelectedCategory(
    { category }: { category: CategoryRecord; },
) {
    return (
        <span>
            {category.name + " / "}
        </span>
    );
}

export function CategorySelector(
    { onSelect, categoriesById, displayType }: {
        onSelect: (category: CategoryRecord | null) => void;
        categoriesById: Map<number, CategoryRecord>;
        displayType: "select" | "selectParent" | "filter";
    },
) {
    const [selectedPath, setSelectedPath] = useState<CategoryRecord[]>([]);

    return (
        <div className="flex flex-wrap items-center gap-2">
            {selectedPath.map((category) => (
                <SelectedCategory key={category.id} category={category} />
            ))}
            <div className="flex flex-row gap-2">
                <SelectSubcategory
                    displayType={displayType}
                    parentCategory={selectedPath[selectedPath.length - 1] ?? null}
                    categoriesById={categoriesById}
                    onSelect={(category) => {
                        if (category) {
                            setSelectedPath((prev) => [...prev, category]);
                            onSelect(category);
                        } else {
                            setSelectedPath([]);
                            onSelect(null);
                        }
                    }}
                />
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                        setSelectedPath([]);
                        onSelect(null);
                    }}
                >
                    Clear
                </Button>
            </div>
        </div>
    );
}
