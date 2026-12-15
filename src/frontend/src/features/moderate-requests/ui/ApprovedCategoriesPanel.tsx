import { type SubmitEvent, useState } from "react";
import { categoryAndDescendantIds, type CategoryRecord } from "../../../entities/catalog";
import { Button } from "../../../shared/ui/atoms/Button";
import { Input } from "../../../shared/ui/atoms/Input";
import { Select } from "../../../shared/ui/atoms/Select";
import { Field } from "../../../shared/ui/molecules/Field";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import { useLocalPage } from "../../../shared/api/useLocalPage";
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
    const [parent, setParent] = useState(category.parent == null ? "" : String(category.parent));
    const excluded = categoryAndDescendantIds(category, categories);
    const availableParents = categories.filter((item) => !excluded.has(item.id));

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (name.trim()) {
            onSave(name.trim(), parent ? Number(parent) : null);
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
                <Select value={parent} onChange={(event) => setParent(event.target.value)}>
                    <option value="">No parent</option>
                    {availableParents.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </Select>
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
    const page = useLocalPage(categories, 10);
    const [editing, setEditing] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);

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
            <ul className="mt-4 space-y-3">
                {page.items.map((category) => (
                    <li key={category.id} className="rounded-xl bg-slate-50 p-4">
                        <h3 className="font-bold">{category.name}</h3>
                        {editing === category.id
                            ? (
                                <CategoryEditor
                                    category={category}
                                    categories={categories}
                                    onSave={(name, parent) => save(category, name, parent)}
                                    onCancel={() =>
                                        setEditing(null)}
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
                                        onClick={() =>
                                            remove(category)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            )}
                    </li>
                ))}
            </ul>
            <PaginationControls pagination={page} />
        </section>
    );
}
