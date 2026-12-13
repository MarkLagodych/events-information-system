import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { categoryPath } from "../services/category.ts";
import type {
    CategoryRecord,
    PendingSuggestion,
    SuggestionDraft,
} from "../types.ts";
import { buttonPrimary, cardClass, Field, inputClass } from "./ui.tsx";
import { SectionHeading } from "./EventBrowsePages.tsx";

export function SuggestPage({
    categories,
    requests,
    loading,
    error,
    onSubmit,
}: {
    categories: CategoryRecord[];
    requests: PendingSuggestion[];
    loading: boolean;
    error: string;
    onSubmit: (suggestion: SuggestionDraft) => void;
}) {
    const [kind, setKind] = useState<"venue" | "category">("venue");
    const [subcategory, setSubcategory] = useState(false);
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [description, setDescription] = useState("");
    const [parent, setParent] = useState<CategoryRecord | null>(
        categories[0] ?? null,
    );
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    useEffect(() => {
        if (!parent && categories.length) setParent(categories[0]);
    }, [categories, parent]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const normalizedName = name.trim();
        if (!normalizedName) return;
        onSubmit(
            kind === "venue"
                ? {
                    kind,
                    name: normalizedName,
                    address: address.trim(),
                    description: description.trim(),
                }
                : {
                    kind: subcategory ? "subcategory" : "category",
                    name: normalizedName,
                    ...(subcategory
                        ? {
                            parent: parent
                                ? categoryPath(parent, categoriesById)
                                : "",
                            parentId: parent?.id,
                        }
                        : {}),
                },
        );
        setName("");
        setAddress("");
        setDescription("");
    }

    return (
        <>
            <SectionHeading
                eyebrow="Suggestions"
                title="Suggest a Venue or Category"
                text="Send a venue, category, or subcategory to moderators for approval."
                action={null}
            />
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <form
                    onSubmit={submit}
                    className={`${cardClass} space-y-5 p-6`}
                >
                    <Field label="What would you like to suggest?">
                        <select
                            value={kind}
                            onChange={(event) =>
                                setKind(
                                    event.target.value as "venue" | "category",
                                )}
                            className={inputClass}
                        >
                            <option value="venue">Venue</option>
                            <option value="category">Category</option>
                        </select>
                    </Field>
                    {kind === "category" && (
                        <>
                            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={subcategory}
                                    onChange={(event) =>
                                        setSubcategory(event.target.checked)}
                                />
                                Add a subcategory under an existing category
                            </label>
                            {subcategory && (
                                <Field label="Parent Category">
                                    <select
                                        required
                                        value={parent?.id ?? ""}
                                        onChange={(event) =>
                                            setParent(
                                                categories.find(
                                                    (item) =>
                                                        item.id ===
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ),
                                                ) ?? null,
                                            )}
                                        className={inputClass}
                                    >
                                        {categories.map((item) => (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                {categoryPath(
                                                    item,
                                                    categoriesById,
                                                )}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            )}
                        </>
                    )}
                    <Field
                        label={kind === "venue"
                            ? "Venue Name"
                            : subcategory
                            ? "Subcategory Name"
                            : "Category Name"}
                    >
                        <input
                            required
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    {kind === "venue" && (
                        <>
                            <Field label="Address">
                                <input
                                    required
                                    value={address}
                                    onChange={(event) =>
                                        setAddress(event.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Description">
                                <textarea
                                    required
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(event.target.value)}
                                    className={`${inputClass} min-h-24`}
                                />
                            </Field>
                        </>
                    )}
                    <button className={buttonPrimary}>Send for approval</button>
                </form>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">
                        Your Pending Requests
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Only your requests awaiting moderator review are shown
                        here.
                    </p>
                    {error && (
                        <p className="mt-4 text-sm text-red-600">{error}</p>
                    )}
                    <div className="mt-4 space-y-3">
                        {requests.map((request) => (
                            <article
                                key={request.id}
                                className={`rounded-xl border p-4 ${
                                    request.status === "Approved"
                                        ? "border-emerald-300 bg-emerald-50"
                                        : request.status === "Rejected"
                                        ? "border-rose-300 bg-rose-50"
                                        : "border-amber-300 bg-amber-50"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-bold uppercase text-emerald-700">
                                            {request.kind === "subcategory"
                                                ? "Subcategory"
                                                : request.kind === "venue"
                                                ? "Venue"
                                                : "Category"}
                                        </p>
                                        <h3 className="mt-1 font-black">
                                            {request.parent
                                                ? `${request.parent} / ${request.name}`
                                                : request.name}
                                        </h3>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                            request.status === "Approved"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : request.status === "Rejected"
                                                ? "bg-rose-100 text-rose-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {request.status}
                                    </span>
                                </div>
                                {request.address && (
                                    <p className="mt-1 text-sm text-slate-600">
                                        {request.address}
                                    </p>
                                )}
                                {request.status === "Rejected" && (
                                    <div className="mt-3 rounded-lg border border-rose-200 bg-white/70 p-3 text-sm">
                                        <p className="font-bold text-rose-700">
                                            Rejected
                                        </p>
                                        <p className="mt-1 text-rose-700">
                                            {request.rejectionReason?.trim() ||
                                                "The moderator did not provide a rejection reason."}
                                        </p>
                                    </div>
                                )}
                            </article>
                        ))}
                        {!loading && requests.length === 0 && !error && (
                            <p className="py-5 text-sm text-slate-500">
                                You have no pending venue or category requests.
                            </p>
                        )}
                        {loading && (
                            <p className="py-5 text-sm text-slate-500">
                                Loading your requests...
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
