// TODO Category moderation page (editing/deleting)
/*
type CategoriesPageProps = {
    categories: CategoryRecord[];
    onCreateCategory: (name: string, parentId: number | null) => void;
};

export function CategoriesPage(
    { categories, onCreateCategory }: CategoriesPageProps,
) {
    const [openCategory, setOpenCategory] = useState<number | null>(null);
    const [parentCategory, setParentCategory] = useState<CategoryRecord | null>(null);
    const [categoryName, setCategoryName] = useState("");
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    function openEditor(
        parent: number | null = null,
    ) {
        setParentCategory(parent ? categoriesById.get(parent) ?? null : null);
        setCategoryName("");
    }

    function saveCategory(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = categoryName.trim();
        if (!name || !parentCategory) return;
        const parentId = parentCategory ? parentCategory.id : null;
        if (parentCategory && parentId == null) return;
        onCreateCategory(name, parentId);
        if (editor.mode === "add-subcategory") setOpenCategory(editor.parent);
        setEditor(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="Event Categories"
                text="Submit new categories or subcategories for approval. Existing categories are read-only."
                action={
                    <button
                        onClick={() => openEditor("add-category")}
                        className={buttonPrimary}
                    >
                        + Add Category
                    </button>
                }
            />
            <div className="grid gap-5">
                {categories.map((category) => (
                    <section
                        key={category.id}
                        className={`${cardClass} overflow-hidden`}
                    >
                        <button
                            onClick={() =>
                                setOpenCategory((prev) =>
                                    prev === category.id ? null : category.id
                                )}
                            aria-expanded={openCategory === category.id}
                            className="flex w-full items-center justify-between px-6 py-5 text-left font-black"
                        >
                            {categoryPath(category, categoriesById)}
                            <span aria-hidden="true">
                                {openCategory === category.id ? "−" : "+"}
                            </span>
                        </button>
                        {openCategory === category.id && (
                            <div className="border-t border-slate-200 px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                    {category.children.map((childId) => {
                                        const child = categoriesById.get(
                                            childId,
                                        );
                                        return child
                                            ? (
                                                <span
                                                    key={child.id}
                                                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                                                >
                                                    {categoryPath(
                                                        child,
                                                        categoriesById,
                                                    )}
                                                </span>
                                            )
                                            : null;
                                    })}
                                    {category.children.length === 0 && (
                                        <p className="text-sm text-slate-500">
                                            No subcategories yet.
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() =>
                                        openEditor(
                                            "add-subcategory",
                                            category.id,
                                        )}
                                    className={`${buttonSecondary} mt-5`}
                                >
                                    Add Subcategory
                                </button>
                            </div>
                        )}
                    </section>
                ))}
            </div>
            {editor && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-editor-title"
                        onSubmit={saveCategory}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2
                            id="category-editor-title"
                            className="text-xl font-black"
                        >
                            {editor.mode === "add-category" ? "Add Category" : "Add Subcategory"}
                        </h2>
                        {editor.mode === "add-subcategory" && (
                            <p className="text-sm text-slate-600">
                                Parent category:{" "}
                                {editor.parent == null ? "" : categoriesById.get(editor.parent)
                                    ? categoryPath(
                                        categoriesById.get(editor.parent)!,
                                        categoriesById,
                                    )
                                    : ""}
                            </p>
                        )}
                        <Field
                            label={editor.mode === "add-subcategory"
                                ? "Subcategory Name"
                                : "Category Name"}
                        >
                            <input
                                autoFocus
                                required
                                value={categoryName}
                                onChange={(event) => setCategoryName(event.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditor(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Submit for Approval
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
    */
