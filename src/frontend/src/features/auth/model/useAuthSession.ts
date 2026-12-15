import { getMyRegistrations } from "../../../entities/registration/index.ts";
import type { PublicDataResponse } from "../../../entities/catalog/index.ts";
import { useState, useCallback, useEffect } from "react";
import type { AuthenticatedUser } from "../../../entities/user/index.ts";
import { clearSavedToken, getSavedToken } from "../../../shared/api/httpClient.ts";
import { loadPublicData } from "../../../entities/catalog/index.ts";
import { getCurrentUser, authenticate as authenticateWithApi, logout } from "../api/authApi.ts";
import { getErrorMessage } from "../../../shared/lib/errors.ts";

function partitionUserRegistrations(
    registrations: Awaited<ReturnType<typeof getMyRegistrations>>,
    publicEvents: PublicDataResponse["events"],
) {
    const paidEventFeeIds = new Set<number>();
    for (const event of publicEvents) {
        if (!event.advancePaymentRequired) continue;
        for (const fee of event.fees) {
            if (fee.price > 0) paidEventFeeIds.add(fee.id);
        }
    }

    const pendingPaymentIds = registrations
        .filter((registration) =>
            registration.eventFeeId != null &&
            registration.paymentConfirmedAt == null &&
            paidEventFeeIds.has(registration.eventFeeId)
        )
        .map((registration) => registration.eventId);
    const pendingSet = new Set(pendingPaymentIds);
    const registeredIds = registrations
        .filter((registration) => !pendingSet.has(registration.eventId))
        .map((registration) => registration.eventId);
    const registrationIds = Object.fromEntries(
        registrations.map((registration) => [
            registration.eventId,
            registration.registrationId,
        ]),
    );

    return { registeredIds, registrationIds, pendingPaymentIds };
}

export function useAuthSession(
    flash: (message: string) => void,
    onNavigate: (nextPage: string) => void,
) {
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState<string[]>([]);
    const [registrationIds, setRegistrationIds] = useState<
        Record<string, number>
    >({});
    const [pendingPaymentIds, setPendingPaymentIds] = useState<string[]>([]);

    const clearAuthState = useCallback(() => {
        clearSavedToken();
        setUser(null);
        setRegisteredIds([]);
        setCalendarIds([]);
        setRegistrationIds({});
        setPendingPaymentIds([]);
    }, []);

    const loadMyRegistrations = useCallback(async (token: string) => {
        const [registrations, publicData] = await Promise.all([
            getMyRegistrations(token),
            loadPublicData(),
        ]);
        const {
            registeredIds,
            registrationIds,
            pendingPaymentIds,
        } = partitionUserRegistrations(registrations, publicData.events);
        setRegisteredIds(registeredIds);
        setCalendarIds(registeredIds);
        setRegistrationIds(registrationIds);
        setPendingPaymentIds(pendingPaymentIds);
    }, []);

    useEffect(() => {
        let mounted = true;
        const savedToken = getSavedToken();

        async function restoreSession() {
            if (!savedToken) return;

            try {
                const currentUser = await getCurrentUser(savedToken);
                if (!mounted || !currentUser) return;

                setUser(currentUser);
                try {
                    await loadMyRegistrations(savedToken);
                } catch (error) {
                    if (mounted) {
                        const message = getErrorMessage(error);
                        if (/401|unauthorized/i.test(message)) {
                            clearAuthState();
                        }
                        flash(`Could not load your registrations: ${message}`);
                    }
                }
            } catch (error) {
                clearAuthState();
                if (mounted) {
                    flash(
                        `Your saved session could not be restored: ${getErrorMessage(error)}`,
                    );
                }
            }
        }

        if (savedToken) void restoreSession();

        return () => {
            mounted = false;
        };
    }, [flash, loadMyRegistrations, clearAuthState]);

    const role = user?.role ?? "Unregistered";
    const isRegistered = role !== "Unregistered";
    const isUser = role === "USER";
    const canModerate = role === "MODERATOR" || role === "ADMIN";
    const isAdmin = role === "ADMIN";

    async function authenticate(
        mode: "login" | "register",
        credentials: { email: string; login: string; password: string; },
    ) {
        setAuthBusy(true);
        setAuthError("");
        try {
            const session = await authenticateWithApi(mode, credentials);
            setUser(session.user);
            void loadMyRegistrations(session.token).catch((error: unknown) => {
                const message = getErrorMessage(error);
                if (/401|unauthorized/i.test(message)) {
                    clearAuthState();
                }
                flash(`Could not load your registrations: ${message}`);
            });
            onNavigate("events");
            flash(
                mode === "login" ? "Signed in successfully." : "Account created successfully.",
            );
        } catch (error) {
            setAuthError(getErrorMessage(error, "Authentication failed."));
        } finally {
            setAuthBusy(false);
        }
    }

    async function signOut() {
        await logout().catch(() => { });
        clearAuthState();
        onNavigate("events");
        flash("Signed out.");
    }

    return {
        user,
        role,
        isRegistered,
        isUser,
        canModerate,
        isAdmin,
        authBusy,
        authError,
        setAuthError,
        registeredIds,
        setRegisteredIds,
        calendarIds,
        setCalendarIds,
        registrationIds,
        setRegistrationIds,
        pendingPaymentIds,
        setPendingPaymentIds,
        authenticate,
        signOut,
    };
}
