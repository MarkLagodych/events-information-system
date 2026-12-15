import { Button } from "../../../shared/ui/atoms/Button";
import type { AuthenticatedUser } from "../../../entities/user";
import { NavButton } from "../../../shared/ui/atoms/NavButton";
import { MobileNav } from "../../../shared/ui/atoms/MobileNav";

interface HeaderSession {
    user: AuthenticatedUser | null;
    role: string;
    isRegistered: boolean;
    canModerate: boolean;
    isAdmin: boolean;
    signOut: () => void;
}

interface HeaderNavigation {
    page: string;
    mobileMenu: boolean;
    navigate: (page: string) => void;
    toggleMobileMenu: () => void;
}

function getMenuItems({ isRegistered, canModerate, isAdmin }: HeaderSession) {
    const events = { page: "events", label: "Events" };
    const calendar = { page: "calendar", label: "My Calendar" };
    const suggest = { page: "suggest", label: "Suggest" };
    const myEvents = { page: "my-events", label: "My Events" };
    const create = { page: "create", label: "Create Event" };
    const management = [
        ...(canModerate ? [{ page: "moderation", label: "Moderation" }] : []),
        ...(isAdmin ? [{ page: "users", label: "Users" }] : []),
        ...(isRegistered ? [{ page: "payments", label: "Payments" }] : []),
    ];

    return {
        desktop: [
            events,
            ...(isRegistered ? [calendar, suggest, myEvents, create] : []),
            ...management,
        ],
        mobile: [
            events,
            ...(isRegistered ? [calendar, myEvents, create, suggest] : []),
            ...management,
        ],
    };
}

export function AppHeader(
    { session, navigation }: { session: HeaderSession; navigation: HeaderNavigation },
) {
    const { user, role, signOut } = session;
    const { page, mobileMenu, navigate, toggleMobileMenu } = navigation;
    const menu = getMenuItems(session);

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <button
                    onClick={() => navigate("events")}
                    className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900"
                >
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
                        E
                    </span>
                    Eventis
                </button>
                <nav className="hidden items-center gap-1 lg:flex">
                    {menu.desktop.map((item) => (
                        <NavButton
                            key={item.page}
                            active={page === item.page}
                            onClick={() => navigate(item.page)}
                        >
                            {item.label}
                        </NavButton>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {user
                        ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => navigate("profile")}
                                    className="text-sm font-semibold text-emerald-700 hover:underline"
                                >
                                    {user.login} · {role}
                                </button>
                                <Button
                                    onClick={signOut}
                                    variant="secondary"
                                >
                                    Sign out
                                </Button>
                            </>
                        )
                        : (
                            <>
                                <Button
                                    onClick={() => navigate("login")}
                                    variant="secondary"
                                >
                                    Sign in
                                </Button>
                                <Button
                                    onClick={() => navigate("register")}
                                    variant="primary"
                                >
                                    Create account
                                </Button>
                            </>
                        )}
                </div>

                <button
                    onClick={toggleMobileMenu}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold lg:hidden"
                >
                    Menu
                </button>
            </div>

            {mobileMenu && (
                <div className="border-t border-slate-200 bg-white px-4 py-6 lg:hidden">
                    <div className="grid gap-4">
                        {menu.mobile.map((item) => (
                            <MobileNav
                                key={item.page}
                                onClick={() => navigate(item.page)}
                            >
                                {item.label}
                            </MobileNav>
                        ))}
                        {user
                            ? (
                                <div className="flex items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate("profile")}
                                        className="text-sm font-semibold text-emerald-700 hover:underline"
                                    >
                                        {user.login} · {role}
                                    </button>
                                    <Button
                                        onClick={signOut}
                                        variant="secondary"
                                    >
                                        Sign out
                                    </Button>
                                </div>
                            )
                            : (
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        onClick={() => navigate("login")}
                                        variant="secondary"
                                    >
                                        Sign in
                                    </Button>
                                    <Button
                                        onClick={() => navigate("register")}
                                        variant="primary"
                                    >
                                        Register
                                    </Button>
                                </div>
                            )}
                    </div>
                </div>
            )}
        </header>
    );
}
