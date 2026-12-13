import type { AuthenticatedUser, EventRecord } from "../types.ts";
import { MobileNav, NavButton } from "./EventBrowsePages.tsx";
import {
    buttonPrimary,
    buttonSecondary,
    cardClass,
    Field,
    inputClass,
} from "./ui.tsx";

type AppHeaderProps = {
    page: string;
    user: AuthenticatedUser | null;
    role: string;
    isRegistered: boolean;
    canModerate: boolean;
    isAdmin: boolean;
    mobileMenu: boolean;
    onNavigate: (page: string) => void;
    onToggleMobileMenu: () => void;
    onSignOut: () => void;
};

export function AppHeader({
    page,
    user,
    role,
    isRegistered,
    canModerate,
    isAdmin,
    mobileMenu,
    onNavigate,
    onToggleMobileMenu,
    onSignOut,
}: AppHeaderProps) {
    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <button
                    onClick={() => onNavigate("events")}
                    className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900"
                >
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
                        E
                    </span>
                    Eventis
                </button>
                <nav className="hidden items-center gap-1 lg:flex">
                    <NavButton
                        active={page === "events"}
                        onClick={() => onNavigate("events")}
                    >
                        Events
                    </NavButton>
                    {isRegistered && (
                        <NavButton
                            active={page === "calendar"}
                            onClick={() => onNavigate("calendar")}
                        >
                            My Calendar
                        </NavButton>
                    )}
                    {isRegistered && (
                        <NavButton
                            active={page === "suggest"}
                            onClick={() => onNavigate("suggest")}
                        >
                            Suggest
                        </NavButton>
                    )}
                    {isRegistered && (
                        <NavButton
                            active={page === "my-events"}
                            onClick={() => onNavigate("my-events")}
                        >
                            My Events
                        </NavButton>
                    )}
                    {isRegistered && (
                        <NavButton
                            active={page === "create"}
                            onClick={() => onNavigate("create")}
                        >
                            Create Event
                        </NavButton>
                    )}
                    {canModerate && (
                        <NavButton
                            active={page === "moderation"}
                            onClick={() => onNavigate("moderation")}
                        >
                            Moderation
                        </NavButton>
                    )}
                    {isAdmin && (
                        <NavButton
                            active={page === "users"}
                            onClick={() => onNavigate("users")}
                        >
                            Users
                        </NavButton>
                    )}
                    {isAdmin && (
                        <NavButton
                            active={page === "payments"}
                            onClick={() => onNavigate("payments")}
                        >
                            Payments
                        </NavButton>
                    )}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {user
                        ? (
                            <>
                                <span className="text-sm font-semibold text-slate-600">
                                    {user.login} · {role}
                                </span>
                                <button
                                    onClick={onSignOut}
                                    className={buttonSecondary}
                                >
                                    Sign out
                                </button>
                            </>
                        )
                        : (
                            <>
                                <button
                                    onClick={() => onNavigate("login")}
                                    className={buttonSecondary}
                                >
                                    Sign in
                                </button>
                                <button
                                    onClick={() => onNavigate("register")}
                                    className={buttonPrimary}
                                >
                                    Create account
                                </button>
                            </>
                        )}
                </div>

                <button
                    onClick={onToggleMobileMenu}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold lg:hidden"
                >
                    Menu
                </button>
            </div>

            {mobileMenu && (
                <div className="border-t border-slate-200 bg-white px-4 py-6 lg:hidden">
                    <div className="grid gap-4">
                        <MobileNav onClick={() => onNavigate("events")}>
                            Events
                        </MobileNav>
                        {isRegistered && (
                            <MobileNav onClick={() => onNavigate("calendar")}>
                                My Calendar
                            </MobileNav>
                        )}
                        {isRegistered && (
                            <MobileNav onClick={() => onNavigate("my-events")}>
                                My Events
                            </MobileNav>
                        )}
                        {isRegistered && (
                            <MobileNav onClick={() => onNavigate("create")}>
                                Create Event
                            </MobileNav>
                        )}
                        {isRegistered && (
                            <MobileNav onClick={() => onNavigate("suggest")}>
                                Suggest
                            </MobileNav>
                        )}
                        {canModerate && (
                            <MobileNav onClick={() => onNavigate("moderation")}>
                                Moderation
                            </MobileNav>
                        )}
                        {isAdmin && (
                            <MobileNav onClick={() => onNavigate("users")}>
                                Users
                            </MobileNav>
                        )}
                        {isAdmin && (
                            <MobileNav onClick={() => onNavigate("payments")}>
                                Payments
                            </MobileNav>
                        )}
                        {user
                            ? (
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm font-semibold text-slate-600">
                                        {user.login} · {role}
                                    </span>
                                    <button
                                        onClick={onSignOut}
                                        className={buttonSecondary}
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )
                            : (
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => onNavigate("login")}
                                        className={buttonSecondary}
                                    >
                                        Sign in
                                    </button>
                                    <button
                                        onClick={() => onNavigate("register")}
                                        className={buttonPrimary}
                                    >
                                        Register
                                    </button>
                                </div>
                            )}
                    </div>
                </div>
            )}
        </header>
    );
}

type RegistrationModalProps = {
    event: EventRecord | null;
    ticketType: string;
    onTicketTypeChange: (ticketType: string) => void;
    onCancel: () => void;
    onConfirm: () => void;
};

export function RegistrationModal({
    event,
    ticketType,
    onTicketTypeChange,
    onCancel,
    onConfirm,
}: RegistrationModalProps) {
    if (!event) return null;

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="registration-title"
                onSubmit={(formEvent) => {
                    formEvent.preventDefault();
                    onConfirm();
                }}
                className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
            >
                <div>
                    <h2 id="registration-title" className="text-xl font-black">
                        Register for {event.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {event.ticketTypes.length > 0
                            ? "Choose an admission type to continue."
                            : "Free to register (no ticket categories)."}
                    </p>
                    {event.advancePaymentRequired && (
                        <p className="mt-2 text-sm font-bold text-amber-700">
                            Advance payment is required and must be confirmed by
                            an administrator.
                        </p>
                    )}
                </div>
                {event.ticketTypes.length > 0 && (
                    <Field label="Ticket category">
                        <select
                            required
                            value={ticketType}
                            onChange={(formEvent) =>
                                onTicketTypeChange(formEvent.target.value)}
                            className={inputClass}
                        >
                            {event.ticketTypes.map((ticket) => (
                                <option key={ticket.name} value={ticket.name}>
                                    {ticket.name} ·{" "}
                                    {ticket.price.trim().toLowerCase() ===
                                            "free"
                                        ? "Free admission"
                                        : ticket.price}
                                </option>
                            ))}
                        </select>
                    </Field>
                )}
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className={buttonSecondary}
                    >
                        Cancel
                    </button>
                    <button
                        className={buttonPrimary}
                    >
                        Confirm Registration
                    </button>
                </div>
            </form>
        </div>
    );
}
