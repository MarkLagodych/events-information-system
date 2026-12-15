import type { ReactNode } from "react";
import { UserLink } from "../../../entities/user";
import { formatEventDate, useEventAverageRating } from "../../../entities/catalog";
import type { EventRecord } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";

function Info(
    { title, value }: { title: string; value: ReactNode },
) {
    return (
        <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {title}
            </p>
            <p className="mt-1 font-semibold text-slate-800">{value}</p>
        </div>
    );
}

export function EventSummary({ event }: { event: EventRecord }) {
    const average = useEventAverageRating(event.id, event.status === "Approved");
    return (
        <section className={`${cardClass} overflow-hidden`}>
            <div className="p-6 sm:p-8">
                <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {event.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {event.status}
                    </span>
                </div>
                <h1 className="mt-4 text-3xl font-black sm:text-4xl">
                    {event.title}
                </h1>
                <p className="mt-5 leading-7 text-slate-600">
                    {event.description}
                </p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <Info title="Event ID" value={event.id} />
                    <Info
                        title="Start"
                        value={formatEventDate(event.start)}
                    />
                    <Info
                        title="End"
                        value={formatEventDate(event.end)}
                    />
                    <Info title="Venue" value={event.venue} />
                    <Info title="Address" value={event.address} />
                    <Info
                        title="Organizer"
                        value={<UserLink id={event.owner} name={event.organizer} />}
                    />
                    <Info
                        title="Average rating"
                        value={average.data != null
                            ? `★ ${average.data.toFixed(2)} / 5`
                            : average.isLoading
                            ? "Loading..."
                            : average.isError
                            ? "Unavailable"
                            : "Not rated yet"}
                    />
                    <Info title="Price" value={event.price} />
                </div>
            </div>
        </section>
    );
}
