import { Button } from "../../../shared/ui/atoms/Button";
import type { EventRecord } from "../model/types";
import { cardClass } from "../../../shared/ui/styles";
import { formatEventDate } from "../lib/eventMapper";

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
            <Button onClick={onOpen} variant="secondary">
                View Event
            </Button>
            {canEdit && (
                <Button
                    type="button"
                    onClick={onEdit}
                    variant="secondary"
                >
                    Edit
                </Button>
            )}
            <Button
                type="button"
                onClick={onDelete}
                variant="secondary"
            >
                Delete
            </Button>
        </article>
    );
}
