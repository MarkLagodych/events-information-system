export const routes = {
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
    profile: "/spa/profile",
    userDetail: "/spa/user/:id",
    userDetailAlias: "/user/:id",
    fallback: "*",
} as const;

export function userPath(id: string) {
    return routes.userDetail.replace(":id", encodeURIComponent(id));
}
