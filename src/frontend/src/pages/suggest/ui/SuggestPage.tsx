import { PendingRequests } from "./PendingRequests";
import { Select } from "../../../shared/ui/atoms/Select";
import { Input } from "../../../shared/ui/atoms/Input";
import { Button } from "../../../shared/ui/atoms/Button";
import type { CategoryRecord } from "../../../entities/catalog";
import type { PendingSuggestion, SuggestionDraft } from "../../../entities/suggestion";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { categoryPath, CategorySelector } from "../../../entities/catalog";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import { cardClass, inputClass } from "../../../shared/ui/styles";
import { Field } from "../../../shared/ui/molecules/Field";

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
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [description, setDescription] = useState("");
    const [parent, setParent] = useState<CategoryRecord | null>(null);
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    function submit(event: SubmitEvent<HTMLFormElement>) {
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
                    kind: "category",
                    name: normalizedName,
                    parent: parent ? categoryPath(parent, categoriesById) : "",
                    parentId: parent?.id,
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
                        <Select
                            value={kind}
                            onChange={(event) =>
                                setKind(
                                    event.target.value as "venue" | "category",
                                )}
                        >
                            <option value="venue">Venue</option>
                            <option value="category">Category</option>
                        </Select>
                    </Field>
                    {kind === "category" && (
                        <Field label="Parent category">
                            <CategorySelector
                                displayType="selectParent"
                                categoriesById={categoriesById}
                                onSelect={(category) => setParent(category)}
                            />
                        </Field>
                    )}
                    <Field
                        label={kind === "venue" ? "Venue Name" : "Category Name"}
                    >
                        <Input
                            required
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                        />
                    </Field>
                    {kind === "venue" && (
                        <>
                            <Field label="Address">
                                <Input
                                    required
                                    value={address}
                                    onChange={(event) => setAddress(event.target.value)}
                                />
                            </Field>
                            <Field label="Description">
                                <textarea
                                    required
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    className={`${inputClass} min-h-24`}
                                />
                            </Field>
                        </>
                    )}
                    <Button variant="primary">Send for approval</Button>
                </form>

                <PendingRequests requests={requests} loading={loading} error={error} />
            </div>
        </>
    );
}
