import type { EventRecord } from "../../../entities/catalog";
import type { AuthenticatedUser } from "../../../entities/user";
import { usePendingPayments } from "../../../features/confirm-payment";
import { PaymentPage } from "./PaymentPage";

export function PaymentsSection({ events, user, onFlash }: { events: EventRecord[]; user: AuthenticatedUser; onFlash: (message: string) => void; }) {
    const payments = usePendingPayments({ events, user, onFlash });
    return (
        <>
            {payments.error && <p role="alert" className="text-red-700">{payments.error}</p>}
            {user.role === "USER" && (
                <p className="mb-4 text-sm text-amber-700">
                    Your events' pending payments are listed here. The current backend only permits administrators,
                    moderators or the registration owner to confirm a payment.
                </p>
            )}
            <PaymentPage
                registrations={payments.page.items}
                loading={payments.loading}
                events={payments.eligible}
                pagination={payments.page}
                onConfirmPayment={payments.confirm}
                busy={payments.busy}
                canConfirm={payments.canConfirm}
            />
        </>
    );
}
