import { type SubmitEvent, useState } from "react";
import {
    categoryAndDescendantIds,
    CategorySelector,
    type CategoryRecord,
} from "../../../entities/catalog";
import { Button } from "../../../shared/ui/atoms/Button";
import { Input } from "../../../shared/ui/atoms/Input";
import { Field } from "../../../shared/ui/molecules/Field";
import { cardClass } from "../../../shared/ui/styles";
import { deleteCategory, updateCategory } from "../api/moderationApi";
import { getErrorMessage } from "../../../shared/lib/errors";

interface CategoryEditorProps {
    category: CategoryRecord;
    categories: CategoryRecord[];
    onSave: (name: string, parent: number | null) => void;
    onCancel: () => void;
    busy: boolean;
}

function CategoryEditor({ category, categories, onSave, onCancel, busy }: CategoryEditorProps) {
    const [name, setName] = useState(category.name);
    const [parentId, setParentId] = useState(category.parent);
    const excluded = categoryAndDescendantIds(category, categories);
    const availableParents = new Map(
        categories.filter((item) => !excluded.has(item.id)).map((item) => [item.id, item]),
    );

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (name.trim()) {
            onSave(name.trim(), parentId);
        }
    }

    return (
        <form className="mt-3 grid gap-3" onSubmit={submit}>
            <Field label="Name">
                <Input
                    required
                    maxLength={255}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />
            </Field>
            <Field label="Parent category">
                <CategorySelector
                    displayType="selectParent"
                    categoriesById={availableParents}
                    selectedId={parentId}
                    disabled={busy}
                    onSelect={(parent) => setParentId(parent?.id ?? null)}
                />
            </Field>
            <div className="flex gap-2">
                <Button variant="primary" disabled={busy} type="submit">
                    Save
                </Button>
                <Button variant="secondary" type="button" onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}

interface ApprovedCategoriesPanelProps {
    categories: CategoryRecord[];
    refresh: () => Promise<void>;
}

export function ApprovedCategoriesPanel({ categories, refresh }: ApprovedCategoriesPanelProps) {
    const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
    const [editing, setEditing] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);
    const categoriesById = new Map(categories.map((category) => [category.id, category]));
    const parentId = selectedParentId != null && categoriesById.has(selectedParentId)
        ? selectedParentId
        : null;
    const directSubcategories = categories.filter((category) => category.parent === parentId);

    async function perform(action: () => Promise<void>) {
        setBusy(true);
        try {
            await action();
            await refresh();
            setEditing(null);
        } catch (error) {
            window.alert(getErrorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    function remove(category: CategoryRecord) {
        if (window.confirm(`Delete category "${category.name}"?`)) {
            void perform(() => deleteCategory(category.id));
        }
    }

    function save(category: CategoryRecord, name: string, parent: number | null) {
        const changes: Parameters<typeof updateCategory>[1] = { name };
        if (parent !== category.parent) {
            if (parent == null) {
                changes.removeParent = true;
            } else {
                changes.parentId = parent;
            }
        }
        void perform(() => updateCategory(category.id, changes));
    }

    return (
        <section className={`${cardClass} mt-6 p-6`}>
            <h2 className="text-xl font-black">Approved Categories</h2>
            <div className="mt-4">
                <Field label="Parent category">
                    <CategorySelector
                        displayType="selectParent"
                        categoriesById={categoriesById}
                        selectedId={parentId}
                        disabled={busy}
                        onSelect={(parent) => {
                            setSelectedParentId(parent?.id ?? null);
                            setEditing(null);
                        }}
                    />
                </Field>
            </div>
            {directSubcategories.length === 0 && (
                <p className="mt-4 text-sm text-slate-500">
                    {parentId == null ? "No top-level categories." : "No subcategories."}
                </p>
            )}
            <ul className="mt-4 space-y-3">
                {directSubcategories.map((category) => (
                    <li key={category.id} className="rounded-xl bg-slate-50 p-4">
                        <h3 className="font-bold">{category.name}</h3>
                        {editing === category.id
                            ? (
                                <CategoryEditor
                                    category={category}
                                    categories={categories}
                                    onSave={(name, parent) => save(category, name, parent)}
                                    onCancel={() => setEditing(null)}
                                    busy={busy}
                                />
                            )
                            : (
                                <div className="mt-2 flex gap-2">
                                    <Button
                                        disabled={busy}
                                        variant="secondary"
                                        onClick={() => setEditing(category.id)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        disabled={busy}
                                        variant="secondary"
                                        onClick={() => remove(category)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
