import type { TicketType } from "../../../entities/catalog";
import { Input } from "../../../shared/ui/atoms/Input";
import { Field } from "../../../shared/ui/molecules/Field";
import { buttonSecondary } from "../../../shared/ui/styles";

export function TicketTypesEditor(
    { ticketTypes, onAdd, onUpdate, onRemove }: {
        ticketTypes: TicketType[];
        onAdd: () => void;
        onUpdate: (index: number, key: "name" | "price", value: string) => void;
        onRemove: (index: number) => void;
    },
) {
    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-bold text-slate-700">
                    Ticket Categories and Prices
                </span>
                <button
                    type="button"
                    onClick={onAdd}
                    className={`${buttonSecondary} w-full sm:w-auto`}
                >
                    + Add Ticket Type
                </button>
            </div>
            {ticketTypes.length === 0 && (
                <p className="text-sm text-slate-500">
                    Free to register (no ticket categories)
                </p>
            )}
            {ticketTypes.map((ticket, index) => (
                <div
                    key={index}
                    className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"
                >
                    <Field label={`Category ${index + 1}`}>
                        <Input
                            required
                            aria-label={`Ticket type ${index + 1} name`}
                            value={ticket.name}
                            onChange={(event) => onUpdate(index, "name", event.target.value)}
                            placeholder="For example: General admission"
                        />
                    </Field>
                    <Field label={`Price ${index + 1}`}>
                        <div className="flex items-center gap-2">
                            <Input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                aria-label={`Ticket type ${index + 1} price`}
                                value={ticket.price}
                                onChange={(event) => onUpdate(index, "price", event.target.value)}
                                placeholder="250"
                            />
                            <span className="shrink-0 font-bold text-slate-700">€</span>
                        </div>
                    </Field>
                    <button
                        type="button"
                        onClick={() => onRemove(index)}
                        className={`${buttonSecondary} sm:col-span-2`}
                        aria-label={`Remove ticket type ${index + 1}`}
                    >
                        Remove
                    </button>
                </div>
            ))}
        </div>
    );
}
