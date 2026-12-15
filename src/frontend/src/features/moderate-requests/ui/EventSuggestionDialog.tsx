import { DialogForm } from "../../../shared/ui/organisms/DialogForm.tsx";
import { Input } from "../../../shared/ui/atoms/Input.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { SuggestionDraft } from "../../../entities/suggestion/index.ts";
import type { CategoryRecord } from "../../../entities/catalog/index.ts";
import { useState } from "react";
import { categoryPath, CategorySelector } from "../../../entities/catalog/index.ts";
import type { SubmitEvent } from "react";
import { cardClass, inputClass } from "../../../shared/ui/styles.ts";
import { Field } from "../../../shared/ui/molecules/Field.tsx";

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
        onSuggest({ kind: type, ...suggestion });
    }

    return (
        <DialogForm
            aria-labelledby="suggestion-title"
            onSubmit={submit}
            className={`${cardClass} w-full max-w-lg space-y-4 p-6 shadow-2xl`}
        >
            <div>
                <h2 id="suggestion-title" className="text-xl font-black">
                    {(type === "venue") ? "Suggest a Venue" : "Suggest a Category"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Your suggestion will be sent to moderators for review.
                </p>
            </div>
            {(type === "category") && (
                <Field label="Parent Category">
                    <CategorySelector
                        displayType="selectParent"
                        categoriesById={categoriesById}
                        onSelect={(category) => {
                            setSuggestion((prev) => ({
                                ...prev,
                                parent: category ? categoryPath(category, categoriesById) : "",
                                parentId: category?.id ?? null,
                            }));
                        }}
                    />
                </Field>
            )}
            <Field
                label={type === "venue" ? "Venue Name" : "Category Name"}
            >
                <Input
                    required
                    autoFocus
                    value={suggestion.name}
                    onChange={(event) => setField("name", event.target.value)}
                />
            </Field>
            {type === "venue" && (
                <>
                    <Field label="Address">
                        <Input
                            required
                            value={suggestion.address}
                            onChange={(event) => setField("address", event.target.value)}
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
                <Button type="button" onClick={onClose} variant="secondary">
                    Cancel
                </Button>
                <Button variant="primary">Submit Suggestion</Button>
            </div>
        </DialogForm>
    );
}
