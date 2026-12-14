import { ReactNode, useState } from "react";

import { CategoryRecord } from "../types.ts";

export const buttonPrimary =
    "rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50";
export const buttonSecondary =
    "rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50";
export const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";
export const cardClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";

export function Field(
    { label, children, className }: { label: string; children: ReactNode; className?: string },
) {
    return (
        <label className={`block ${className ?? ""}`}>
            <span className="mb-2 block text-sm font-bold text-slate-700">
                {label}
            </span>
            {children}
        </label>
    );
}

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

    function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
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
        <select
            className={inputClass}
            value={parentCategory?.id ?? ""}
            onChange={onChange}
        >
            <option value="">{getUnsetText()}</option>
            {displayIds.map((childId) => (
                <option key={childId} value={childId}>
                    {categoriesById.get(childId)?.name}
                </option>
            ))}
        </select>
    );
}

function SelectedCategory(
    { category }: { category: CategoryRecord },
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
                <button
                    type="button"
                    className={buttonSecondary}
                    onClick={() => {
                        setSelectedPath([]);
                        onSelect(null);
                    }}
                >
                    Clear
                </button>
            </div>
        </div>
    );
}
