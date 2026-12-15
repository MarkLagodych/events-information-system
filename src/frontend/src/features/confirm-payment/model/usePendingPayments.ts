import { useState } from "react";
import type { AuthenticatedUser } from "../../../entities/user";
import { useServerPage } from "../../../shared/api/useServerPage";
import { formatActionError } from "../../../shared/lib/errors";
import { confirmEventRegistrationPayment, getPendingPaymentsPage } from "../api/paymentApi";

export function usePendingPayments({ user, onFlash }: {
    user: AuthenticatedUser;
    onFlash: (message: string) => void;
}) {
    const [busy, setBusy] = useState(false);
    const page = useServerPage(getPendingPaymentsPage, 10, true, `${user.id}:${user.role}`);

    async function confirm(id: number) {
        if (busy) return;
        setBusy(true);
        try {
            await confirmEventRegistrationPayment(id);
            page.reload();
            onFlash("Payment confirmed.");
        } catch (error) {
            onFlash(formatActionError("Could not confirm payment", error));
        } finally {
            setBusy(false);
        }
    }

    return { page, busy, confirm };
}
