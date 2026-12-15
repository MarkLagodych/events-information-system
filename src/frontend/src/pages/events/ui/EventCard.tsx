import { UserLink } from "../../../entities/user";
import type { EventRecord } from "../../../entities/catalog";
import { formatEventDate, useEventAverageRating } from "../../../entities/catalog";
import { Button } from "../../../shared/ui/atoms/Button";
import { cardClass } from "../../../shared/ui/styles";

interface EventCardProps {
    event: EventRecord;
    registration: { disabled: boolean; label: string };
    onOpen: () => void;
    onRegister: () => void;
}

export function EventCard({ event, registration, onOpen, onRegister }: EventCardProps) {
    const average = useEventAverageRating(event.id, event.status === "Approved");
    const capacityText = event.capacity !== null
        ? `${event.attendees} / ${event.capacity}`
        : `${event.attendees} · unlimited capacity`;

    return (
        <article
            className={`${cardClass} flex overflow-hidden flex-col transition hover:-translate-y-1 hover:shadow-lg`}
        >
            <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        {event.category}
                    </span>
                    {average.data != null && (
                        <span className="text-sm font-bold text-amber-600">
                            ★ {average.data.toFixed(2)}
                        </span>
                    )}
                </div>
                <button
                    onClick={() => onOpen()}
                    className="mt-4 text-left text-xl font-black leading-tight hover:text-emerald-700"
                >
                    {event.title}
                </button>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p>📅 {formatEventDate(event.start)}</p>
                    <p>📍 {event.venue}, {event.address}</p>
                    <p>👥 {capacityText}</p>
                    <p>
                        Organizer: <UserLink id={event.owner} name={event.organizer} />
                    </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <strong className="text-sm text-slate-900">
                        {event.price}
                    </strong>
                    <Button
                        disabled={registration.disabled}
                        onClick={() => onRegister()}
                        variant="primary"
                    >
                        {registration.label}
                    </Button>
                </div>
            </div>
        </article>
    );
}
