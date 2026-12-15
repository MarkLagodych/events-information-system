import { useCallback, useState } from "react";

interface RegistrationSnapshot {
    registeredIds: string[];
    registrationIds: Record<string, number>;
    pendingPaymentIds: string[];
}

export function useRegistrationState() {
    const [registeredIds, setRegisteredIds] = useState<string[]>([]);
    const [calendarIds, setCalendarIds] = useState<string[]>([]);
    const [registrationIds, setRegistrationIds] = useState<Record<string, number>>({});
    const [pendingPaymentIds, setPendingPaymentIds] = useState<string[]>([]);

    const reset = useCallback(() => {
        setRegisteredIds([]);
        setCalendarIds([]);
        setRegistrationIds({});
        setPendingPaymentIds([]);
    }, []);

    const restore = useCallback((snapshot: RegistrationSnapshot) => {
        setRegisteredIds(snapshot.registeredIds);
        setCalendarIds(snapshot.registeredIds);
        setRegistrationIds(snapshot.registrationIds);
        setPendingPaymentIds(snapshot.pendingPaymentIds);
    }, []);

    return {
        state: { registeredIds, calendarIds, registrationIds, pendingPaymentIds },
        actions: { setRegisteredIds, setCalendarIds, setRegistrationIds, setPendingPaymentIds },
        reset,
        restore,
    };
}

export type RegistrationState = ReturnType<typeof useRegistrationState>;
