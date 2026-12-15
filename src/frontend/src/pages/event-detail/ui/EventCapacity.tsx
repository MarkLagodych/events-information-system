import type { EventRecord } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";

export function EventCapacity({ event }: { event: EventRecord }) {
    const fillPercents = event.capacity !== null && event.capacity > 0
        ? Math.min(100, Math.floor(event.attendees / event.capacity * 100))
        : 0;

    const capacityText = event.capacity === null
        ? "Unlimited"
        : `${event.attendees} / ${event.capacity}`;

    const freeSpotsText = event.capacity == null
        ? `${event.attendees} registered · Unlimited capacity`
        : `${
            Math.max(
                0,
                event.capacity - event.attendees,
            )
        } spots available`;

    return (
        <div className={`${cardClass} p-6`}>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Capacity
            </p>
            <p className="mt-2 text-3xl font-black">
                {capacityText}
            </p>
            {event.capacity != null && (
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${fillPercents}%` }}
                    />
                </div>
            )}
            <p className="mt-2 text-sm text-slate-500">
                {freeSpotsText}
            </p>
        </div>
    );
}
