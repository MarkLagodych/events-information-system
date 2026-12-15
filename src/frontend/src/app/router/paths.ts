export const routePaths = {
    home: "/",
    events: "/spa/events",
    eventDetail: "/spa/events/:eventId",
    login: "/spa/login",
    register: "/spa/register",
    calendar: "/spa/calendar",
    suggest: "/spa/suggest",
    myEvents: "/spa/my-events",
    create: "/spa/create",
    moderation: "/spa/moderation",
    payments: "/spa/payments",
    users: "/spa/users",
    fallback: "*",
} as const;

export function getPagePath(page: string) {
    return `/spa/${page}`;
}

export function getEventPath(eventId: string | null) {
    return eventId ? `${routePaths.events}/${encodeURIComponent(eventId)}` : routePaths.events;
}
