import type { AppModel } from "../../model/useAppModel";
import { AuthSection } from "../../../pages/auth";
import { ProfilePage } from "../../../pages/profile";
export function AuthRoute({ model, mode }: { model: AppModel; mode: "login" | "register" }) {
    const { auth, navigation } = model;
    return (
        <AuthSection
            mode={mode}
            busy={auth.authBusy}
            error={auth.authError}
            onClearError={() => auth.setAuthError("")}
            onNavigate={navigation.navigate}
            onAuthenticate={auth.authenticate}
        />
    );
}

export function ProfileRoute({ model }: { model: AppModel }) {
    const { user, setUser } = model.auth;
    return user
        ? (
            <ProfilePage
                key={user.id}
                user={user}
                onUpdated={setUser}
            />
        )
        : <p>Sign in to view your profile.</p>;
}
