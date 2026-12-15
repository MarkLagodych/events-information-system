import type { EventRecord } from "../model/types";

interface RegistrationStatus {
    registered: boolean;
    paymentPending: boolean;
    currentTime: number;
}

export function getRegistrationStatus(
    event: EventRecord,
    status: RegistrationStatus,
    availableLabel: string,
) {
    const { registered, paymentPending, currentTime } = status;
    const started = new Date(event.start).getTime() <= currentTime;
    const full = event.capacity !== null && event.attendees >= event.capacity;
    const disabled = started || paymentPending || (!registered && full);

    if (registered) return { disabled, label: "Unregister" };
    if (paymentPending) return { disabled, label: "Payment pending" };
    if (started) return { disabled, label: "Registration closed" };
    if (full) return { disabled, label: "Sold Out" };
    return { disabled, label: availableLabel };
}
