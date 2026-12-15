import { useCallback } from "react";
import { getAttendeesPage } from "../../../entities/registration";
import { UserLink } from "../../../entities/user";
import type { PageParams } from "../../../shared/api/types";
import { useServerPage } from "../../../shared/api/useServerPage";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import { cardClass } from "../../../shared/ui/styles";

export function RegisteredUsers({
    eventId,
    viewerId,
    attendeeCount,
}: {
    eventId: string;
    viewerId: string;
    attendeeCount: number;
}) {
    const fetcher = useCallback((params: PageParams) => getAttendeesPage(eventId, params), [
        eventId,
    ]);
    const page = useServerPage(fetcher, 10, true, `${eventId}:${viewerId}:${attendeeCount}`);
    return (
        <section className={`${cardClass} p-6`}>
            <h3 className="font-black">Registered Users ({page.totalItems})</h3>
            {page.loading && <p>Loading registrations...</p>}
            {page.error && <p role="alert">{page.error}</p>}
            {!page.loading && !page.error && !page.items.length && <p>No registered users.</p>}
            <ul className="mt-3 space-y-2">
                {page.items.map((user) => (
                    <li key={user.id}>
                        <UserLink
                            id={user.userId}
                            name={user.userLogin}
                        />
                    </li>
                ))}
            </ul>
            <PaginationControls pagination={page} />
        </section>
    );
}
