import { DialogForm } from "../../../shared/ui/organisms/DialogForm.tsx";
import { Input } from "../../../shared/ui/atoms/Input.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { VenueRecord } from "../../../entities/catalog/index.ts";
import type { Dispatch, SetStateAction, SubmitEvent } from "react";
import { cardClass, inputClass } from "../../../shared/ui/styles.ts";
import { Field } from "../../../shared/ui/molecules/Field.tsx";

export type VenueDraft = Pick<VenueRecord, "name" | "address" | "description">;

export function EditVenueDialog(
    { draft, setDraft, onSubmit, onClose }: {
        draft: VenueDraft;
        setDraft: Dispatch<SetStateAction<VenueDraft>>;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <DialogForm
            aria-labelledby="edit-venue-title"
            onSubmit={onSubmit}
            className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
        >
            <h2 id="edit-venue-title" className="text-xl font-black">
                Edit Venue
            </h2>
            <Field label="Venue Name">
                <Input
                    required
                    value={draft.name}
                    onChange={(event) =>
                        setDraft((prev) => ({
                            ...prev,
                            name: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Address">
                <Input
                    required
                    value={draft.address}
                    onChange={(event) =>
                        setDraft((prev) => ({
                            ...prev,
                            address: event.target.value,
                        }))}
                />
            </Field>
            <Field label="Description">
                <textarea
                    value={draft.description}
                    onChange={(event) =>
                        setDraft((prev) => ({
                            ...prev,
                            description: event.target.value,
                        }))}
                    className={`${inputClass} min-h-24`}
                />
            </Field>
            <div className="flex justify-end gap-3">
                <Button type="button" onClick={onClose} variant="secondary">
                    Cancel
                </Button>
                <Button variant="primary">Save Venue</Button>
            </div>
        </DialogForm>
    );
}
