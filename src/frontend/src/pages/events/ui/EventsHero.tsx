export function EventsHero() {
    return (
        <section className={
            "overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-violet-600 " +
            "px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14"
        }>
            <div className="max-w-3xl">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">
                    Discover. Organize. Connect.
                </span>
                <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
                    Events, all in one place
                </h1>
                <p className="mt-4 max-w-2xl text-lg text-emerald-100">
                    Search by event, venue, or category, then add events to your personal
                    calendar.
                </p>
            </div>
        </section>
    );
}
