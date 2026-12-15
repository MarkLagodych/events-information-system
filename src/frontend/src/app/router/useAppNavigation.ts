import { useCallback, useState } from "react";
import { useLocation, useMatch, useNavigate } from "react-router";
import { getEventPath, getPagePath, routePaths } from "./paths";

export function useAppNavigation() {
    const location = useLocation();
    const routerNavigate = useNavigate();
    const eventMatch = useMatch(routePaths.eventDetail);
    const [mobileMenu, setMobileMenu] = useState(false);
    const page = location.pathname === routePaths.home
        ? "events"
        : location.pathname.split("/")[2] ?? "events";
    const selectedEventId = eventMatch?.params.eventId ?? null;

    const navigate = useCallback((nextPage: string) => {
        routerNavigate(getPagePath(nextPage));
        setMobileMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [routerNavigate]);

    const selectEvent = useCallback((eventId: string | null) => {
        routerNavigate(getEventPath(eventId));
    }, [routerNavigate]);

    const toggleMobileMenu = useCallback(() => setMobileMenu((value) => !value), []);

    return { page, selectedEventId, mobileMenu, navigate, selectEvent, toggleMobileMenu };
}
