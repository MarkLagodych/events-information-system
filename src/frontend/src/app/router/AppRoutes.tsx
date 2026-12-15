import { Navigate, Route, Routes } from "react-router";
import type { AppModel } from "../model/useAppModel";
import { routePaths } from "./paths";
import {
    renderAuth,
    renderCalendar,
    renderCreate,
    renderEventDetail,
    renderEvents,
    renderModeration,
    renderMyEvents,
    renderPayments,
    renderSuggest,
    renderUsers,
} from "./routeViews";

export function AppRoutes({ model }: { model: AppModel }) {
    return (
        <Routes>
            <Route path={routePaths.home} element={renderEvents(model)} />
            <Route path={routePaths.events} element={renderEvents(model)} />
            <Route path={routePaths.eventDetail} element={renderEventDetail(model)} />
            <Route path={routePaths.login} element={renderAuth(model, "login")} />
            <Route path={routePaths.register} element={renderAuth(model, "register")} />
            <Route path={routePaths.calendar} element={renderCalendar(model)} />
            <Route path={routePaths.suggest} element={renderSuggest(model)} />
            <Route path={routePaths.myEvents} element={renderMyEvents(model)} />
            <Route path={routePaths.create} element={renderCreate(model)} />
            <Route path={routePaths.moderation} element={renderModeration(model)} />
            <Route path={routePaths.payments} element={renderPayments(model)} />
            <Route path={routePaths.users} element={renderUsers(model)} />
            <Route path={routePaths.fallback} element={<Navigate to={routePaths.events} replace />} />
        </Routes>
    );
}
