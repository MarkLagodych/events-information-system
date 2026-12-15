import { EventRecord } from "../types.ts";

import {
    buttonPrimary,
    buttonSecondary,
    cardClass,
    Field,
    inputClass,
} from "../components/utils.tsx";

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
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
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
                        <select
                            required
                            value={ticketType}
                            onChange={(formEvent) => onTicketTypeChange(formEvent.target.value)}
                            className={inputClass}
                        >
                            {event.ticketTypes.map((ticket) => (
                                <option key={ticket.name} value={ticket.name}>
                                    {ticket.name} · {ticket.price.trim().toLowerCase() ===
                                            "free"
                                        ? "Free admission"
                                        : ticket.price}
                                </option>
                            ))}
                        </select>
                    </Field>
                )}
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className={buttonSecondary}
                    >
                        Cancel
                    </button>
                    <button
                        className={buttonPrimary}
                    >
                        Confirm Registration
                    </button>
                </div>
            </form>
        </div>
    );
}
