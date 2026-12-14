import { EventRecord } from "../types.ts";
import { formatEventDate } from "../services/eventMapper.ts";
import { buttonSecondary, cardClass } from "./utils.tsx";

export function OwnedEventCard(
    { event, canEdit, onOpen, onEdit, onDelete }: {
        event: EventRecord;
        canEdit: boolean;
        onOpen: () => void;
        onEdit: () => void;
        onDelete: () => void;
    },
) {
    return (
        <article
            className={`${cardClass} flex flex-wrap items-center gap-4 p-5`}
        >
            <div className="min-w-0 flex-1">
                <h2 className="font-black">{event.title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                    {event.id} · {formatEventDate(event.start)} · {event.attendees} attendees
                </p>
            </div>
            <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    event.status === "Approved"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                }`}
            >
                {event.status}
            </span>
            <button onClick={onOpen} className={buttonSecondary}>
                View Event
            </button>
            {canEdit && (
                <button
                    type="button"
                    onClick={onEdit}
                    className={buttonSecondary}
                >
                    Edit
                </button>
            )}
            <button
                type="button"
                onClick={onDelete}
                className={buttonSecondary}
            >
                Delete
            </button>
        </article>
    );
}
