import { DialogForm } from "../../../shared/ui/organisms/DialogForm.tsx";
import { Select } from "../../../shared/ui/atoms/Select.tsx";
import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { EventRecord } from "../../../entities/catalog/index.ts";
import { cardClass } from "../../../shared/ui/styles.ts";
import { Field } from "../../../shared/ui/molecules/Field.tsx";

type RegistrationModalProps = {
    event: EventRecord | null;
    ticketType: string;
    onTicketTypeChange: (ticketType: string) => void;
    onCancel: () => void;
    onConfirm: () => void;
};

export function RegistrationModal({
    event,
    ticketType,
    onTicketTypeChange,
    onCancel,
    onConfirm,
}: RegistrationModalProps) {
    if (!event) return null;

    return (
        <DialogForm
            aria-labelledby="registration-title"
            onSubmit={(formEvent) => {
                formEvent.preventDefault();
                onConfirm();
            }}
            className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
        >
            <div>
                <h2 id="registration-title" className="text-xl font-black">
                    Register for {event.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    {event.ticketTypes.length > 0
                        ? "Choose an admission type to continue."
                        : "Free to register (no ticket categories)."}
                </p>
                {event.advancePaymentRequired && (
                    <p className="mt-2 text-sm font-bold text-amber-700">
                        Advance payment is required and must be confirmed by an administrator.
                    </p>
                )}
            </div>
            {event.ticketTypes.length > 0 && (
                <Field label="Ticket category">
                    <Select
                        required
                        value={ticketType}
                        onChange={(formEvent) => onTicketTypeChange(formEvent.target.value)}
                    >
                        {event.ticketTypes.map((ticket) => (
                            <option key={ticket.name} value={ticket.name}>
                                {ticket.name} · {ticket.price.trim().toLowerCase() ===
                                    "free"
                                    ? "Free admission"
                                    : ticket.price}
                            </option>
                        ))}
                    </Select>
                </Field>
            )}
            <div className="flex justify-end gap-3">
                <Button
                    type="button"
                    onClick={onCancel}
                    variant="secondary"
                >
                    Cancel
                </Button>
                <Button
                    variant="primary"
                >
                    Confirm Registration
                </Button>
            </div>
        </DialogForm>
    );
}
