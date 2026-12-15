import { MainTemplate } from "../shared/ui/templates/MainTemplate";
import { NoticeBanner } from "../shared/ui/molecules/NoticeBanner";
import { AppHeader } from "../widgets/app-header";
import { AppRoutes } from "./router/AppRoutes";
import { AppFooter } from "../widgets/app-footer";
import { RegistrationModal } from "../features/register-for-event";
import { useAppModel } from "./model/useAppModel";

export function App() {
    const model = useAppModel();
    const { navigation, auth, registration, notice } = model;

    return (
        <MainTemplate
            notice={<NoticeBanner notice={notice} />}
            header={<AppHeader session={auth} navigation={navigation} />}
            overlay={<RegistrationModal
                event={registration.registrationEvent ?? null}
                ticketType={registration.selectedTicketType}
                onTicketTypeChange={registration.setSelectedTicketType}
                onCancel={registration.cancelRegistration}
                onConfirm={registration.confirmRegistration}
            />}
            footer={<AppFooter />}
        >
            <AppRoutes model={model} />
        </MainTemplate>
    );
}
