import { Dispatch, SetStateAction } from "react";
import { VenueRecord } from "../types.ts";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./utils.tsx";

export type VenueDraft = Pick<VenueRecord, "name" | "address" | "description">;

// TODO venue moderation: delete operation
export function EditVenueDialog(
    { draft, setDraft, onSubmit, onClose }: {
        draft: VenueDraft;
        setDraft: Dispatch<SetStateAction<VenueDraft>>;
        onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => void;
        onClose: () => void;
    },
) {
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-venue-title"
                onSubmit={onSubmit}
                className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
            >
                <h2 id="edit-venue-title" className="text-xl font-black">
                    Edit Venue
                </h2>
                <Field label="Venue Name">
                    <input
                        required
                        value={draft.name}
                        onChange={(event) =>
                            setDraft((prev) => ({
                                ...prev,
                                name: event.target.value,
                            }))}
                        className={inputClass}
                    />
                </Field>
                <Field label="Address">
                    <input
                        required
                        value={draft.address}
                        onChange={(event) =>
                            setDraft((prev) => ({
                                ...prev,
                                address: event.target.value,
                            }))}
                        className={inputClass}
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
                    <button type="button" onClick={onClose} className={buttonSecondary}>
                        Cancel
                    </button>
                    <button className={buttonPrimary}>Save Venue</button>
                </div>
            </form>
        </div>
    );
}
