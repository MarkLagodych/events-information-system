import { SubmitEvent, useState } from "react";
import { categoryPath } from "../services/category.ts";
import { CategoryRecord, SuggestionDraft } from "../types.ts";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./ui.tsx";

type SuggestionFields = {
    name: string;
    address: string;
    description: string;
    parent: string;
    parentId: number | null;
};

export function EventSuggestionDialog(
    { type, categories, categoriesById, onClose, onSuggest }: {
        type: SuggestionDraft["kind"];
        categories: CategoryRecord[];
        categoriesById: Map<number, CategoryRecord>;
        onClose: () => void;
        onSuggest: (suggestion: SuggestionDraft) => void;
    },
) {
    const [suggestSubcategory, setSuggestSubcategory] = useState(type === "subcategory");
    const [suggestion, setSuggestion] = useState<SuggestionFields>({
        name: "",
        address: "",
        description: "",
        parent: categories[0] ? categoryPath(categories[0], categoriesById) : "",
        parentId: categories[0]?.id ?? null,
    });

    function setField(key: keyof SuggestionFields, value: string) {
        setSuggestion((prev) => ({ ...prev, [key]: value }));
    }

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const kind = type === "category" && suggestSubcategory ? "subcategory" : type;
        onSuggest({ kind, ...suggestion });
    }

    const title = type === "venue"
        ? "Suggest a Venue"
        : type === "category"
        ? suggestSubcategory ? "Suggest a Subcategory" : "Suggest a Category"
        : "Suggest a Subcategory";

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="suggestion-title"
                onSubmit={submit}
                className={`${cardClass} w-full max-w-lg space-y-4 p-6 shadow-2xl`}
            >
                <div>
                    <h2 id="suggestion-title" className="text-xl font-black">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Your suggestion will be sent to moderators for review.
                    </p>
                </div>
                {type === "category" && (
                    <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                        <input
                            type="checkbox"
                            checked={suggestSubcategory}
                            onChange={(event) => setSuggestSubcategory(event.target.checked)}
                        />
                        Add this as a subcategory
                    </label>
                )}
                {(type === "subcategory" || (type === "category" && suggestSubcategory)) && (
                    <Field label="Parent Category">
                        <select
                            required
                            value={suggestion.parentId ?? ""}
                            onChange={(event) => {
                                const parent = categories.find(
                                    (item) => item.id === Number(event.target.value),
                                );
                                setSuggestion((prev) => ({
                                    ...prev,
                                    parent: parent ? categoryPath(parent, categoriesById) : "",
                                    parentId: parent?.id ?? null,
                                }));
                            }}
                            className={inputClass}
                        >
                            {categories.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {categoryPath(item, categoriesById)}
                                </option>
                            ))}
                        </select>
                    </Field>
                )}
                <Field
                    label={type === "venue"
                        ? "Venue Name"
                        : suggestSubcategory
                        ? "Subcategory Name"
                        : "Category Name"}
                >
                    <input
                        required
                        autoFocus
                        value={suggestion.name}
                        onChange={(event) => setField("name", event.target.value)}
                        className={inputClass}
                    />
                </Field>
                {type === "venue" && (
                    <>
                        <Field label="Address">
                            <input
                                required
                                value={suggestion.address}
                                onChange={(event) => setField("address", event.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Description">
                            <textarea
                                required
                                value={suggestion.description}
                                onChange={(event) => setField("description", event.target.value)}
                                className={`${inputClass} min-h-24`}
                            />
                        </Field>
                    </>
                )}
                <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={onClose} className={buttonSecondary}>
                        Cancel
                    </button>
                    <button className={buttonPrimary}>Submit Suggestion</button>
                </div>
            </form>
        </div>
    );
}
