import type { AuthenticatedUser } from "../../../entities/user";
import { EditProfileForm } from "../../../features/edit-profile";
import { cardClass } from "../../../shared/ui/styles";

export function ProfilePage({
    user,
    onUpdated,
}: {
    user: AuthenticatedUser;
    onUpdated: (user: AuthenticatedUser) => void;
}) {
    return (
        <section className={`${cardClass} mx-auto max-w-xl p-6`}>
            <h1 className="text-2xl font-black">My Profile</h1>
            <EditProfileForm user={user} onUpdated={onUpdated} />
        </section>
    );
}
