import { getMyRegistrations, useRegistrationState } from "../../../entities/registration";
import type { PublicDataResponse } from "../../../entities/catalog";
import { useCallback, useEffect, useState } from "react";
import type { AuthenticatedUser } from "../../../entities/user";
import { clearSavedToken, getSavedToken } from "../../../shared/api/httpClient";
import { loadPublicData } from "../../../entities/catalog";
import { authenticate as authenticateWithApi, getCurrentUser, logout } from "../api/authApi";
import { getErrorMessage } from "../../../shared/lib/errors";
import type { Credentials } from "./types";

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
    onNavigate: (nextPage: string) => void,
) {
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const registrations = useRegistrationState();
    const { reset, restore } = registrations;

    const clearAuthState = useCallback(() => {
        clearSavedToken();
        setUser(null);
        reset();
    }, [reset]);

    const loadMyRegistrations = useCallback(async (token: string) => {
        const [registrations, publicData] = await Promise.all([
            getMyRegistrations(token),
            loadPublicData(),
        ]);
        if (getSavedToken() === token) {
            restore(partitionUserRegistrations(registrations, publicData.events));
        }
    }, [restore]);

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
                        window.alert(`Could not load your registrations: ${message}`);
                    }
                }
            } catch (error) {
                clearAuthState();
                if (mounted) {
                    window.alert(
                        `Your saved session could not be restored: ${getErrorMessage(error)}`,
                    );
                }
            }
        }

        if (savedToken) void restoreSession();

        return () => {
            mounted = false;
        };
    }, [loadMyRegistrations, clearAuthState]);

    useEffect(() => {
        if (!user || !registrations.state.pendingPaymentIds.length) return;
        function refreshRegistrations() {
            const token = getSavedToken();
            if (token) void loadMyRegistrations(token).catch(() => undefined);
        }
        window.addEventListener("focus", refreshRegistrations);
        return () => window.removeEventListener("focus", refreshRegistrations);
    }, [user, registrations.state.pendingPaymentIds.length, loadMyRegistrations]);

    const role = user?.role ?? "Unregistered";
    const isRegistered = role !== "Unregistered";
    const isUser = role === "USER";
    const canModerate = role === "MODERATOR" || role === "ADMIN";
    const isAdmin = role === "ADMIN";

    async function authenticate(
        mode: "login" | "register",
        credentials: Credentials,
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
                window.alert(`Could not load your registrations: ${message}`);
            });
            onNavigate("events");
            window.alert(
                mode === "login" ? "Signed in successfully." : "Account created successfully.",
            );
        } catch (error) {
            setAuthError(getErrorMessage(error, "Authentication failed."));
        } finally {
            setAuthBusy(false);
        }
    }

    async function signOut() {
        await logout().catch(() => {});
        clearAuthState();
        onNavigate("events");
        window.alert("Signed out.");
    }

    return {
        user,
        setUser: (updated: AuthenticatedUser) =>
            setUser((current) => current?.id === updated.id ? updated : current),
        role,
        isRegistered,
        isUser,
        canModerate,
        isAdmin,
        authBusy,
        authError,
        setAuthError,
        registrations,
        authenticate,
        signOut,
    };
}
