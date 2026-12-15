import { routes as routePaths } from "../../shared/lib/routes";
export { routePaths };

export function getPagePath(page: string) {
    return `/spa/${page}`;
}

export function getEventPath(eventId: string | null) {
    return eventId ? `${routePaths.events}/${encodeURIComponent(eventId)}` : routePaths.events;
}
