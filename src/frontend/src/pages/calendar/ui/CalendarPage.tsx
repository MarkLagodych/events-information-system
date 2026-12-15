import type { EventRecord } from "../../../entities/catalog";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import { cardClass } from "../../../shared/ui/styles";
import { formatEventDate } from "../../../entities/catalog";

export function CalendarPage(
    { events, onOpen }: { events: EventRecord[]; onOpen: (id: string) => void; },
) {
    return (
        <>
            <SectionHeading
                eyebrow="Personal Overview"
                title="My Calendar"
                text="Events you are registered for."
                action={null}
            />
            <div className="grid gap-4">
                {events.map((event) => (
                    <button
                        key={event.id}
                        onClick={() => onOpen(event.id)}
                        className={
                            `${cardClass} flex items-center gap-4 p-5 text-left transition ` +
                            "hover:border-emerald-300 hover:shadow-md"
                        }
                    >
                        <div className="min-w-0 flex-1">
                            <h3 className="font-black">{event.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                {formatEventDate(event.start)} · {event.venue}
                            </p>
                        </div>
                        <span className="hidden font-bold text-emerald-600 sm:inline">
                            Details →
                        </span>
                    </button>
                ))}
                {events.length === 0 && (
                    <div className={`${cardClass} p-10 text-center text-slate-500`}>
                        There are no events in your calendar yet.
                    </div>
                )}
            </div>
        </>
    );
}
