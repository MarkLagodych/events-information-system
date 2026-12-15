import { Navigate, Route, Routes } from "react-router";
import type { AppModel } from "../model/useAppModel";
import { routePaths } from "./paths";
import { CalendarRoute, EventDetailRoute, EventsRoute } from "./views/EventRoutes";
import { AuthRoute, ProfileRoute } from "./views/AccountRoutes";
import {
    AdminUsersRoute,
    CreateRoute,
    ModerationRoute,
    MyEventsRoute,
    PaymentsRoute,
    SuggestRoute,
} from "./views/ManagementRoutes";
import { UserDetailPage, UserDetailRedirect } from "../../pages/user-detail";

export function AppRoutes({ model }: { model: AppModel }) {
    return (
        <Routes>
            <Route path={routePaths.home} element={<EventsRoute model={model} />} />
            <Route path={routePaths.events} element={<EventsRoute model={model} />} />
            <Route path={routePaths.eventDetail} element={<EventDetailRoute model={model} />} />
            <Route path={routePaths.calendar} element={<CalendarRoute model={model} />} />
            <Route path={routePaths.login} element={<AuthRoute model={model} mode="login" />} />
            <Route
                path={routePaths.register}
                element={<AuthRoute model={model} mode="register" />}
            />
            <Route path={routePaths.profile} element={<ProfileRoute model={model} />} />
            <Route path={routePaths.userDetail} element={<UserDetailPage />} />
            <Route path={routePaths.userDetailAlias} element={<UserDetailRedirect />} />
            <Route path={routePaths.suggest} element={<SuggestRoute model={model} />} />
            <Route path={routePaths.myEvents} element={<MyEventsRoute model={model} />} />
            <Route path={routePaths.create} element={<CreateRoute model={model} />} />
            <Route path={routePaths.moderation} element={<ModerationRoute model={model} />} />
            <Route path={routePaths.payments} element={<PaymentsRoute model={model} />} />
            <Route path={routePaths.users} element={<AdminUsersRoute model={model} />} />
            <Route
                path={routePaths.fallback}
                element={<Navigate to={routePaths.events} replace />}
            />
        </Routes>
    );
}
