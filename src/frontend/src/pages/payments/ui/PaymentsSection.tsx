import type { AuthenticatedUser } from "../../../entities/user";
import { usePendingPayments } from "../../../features/confirm-payment";
import { PaymentPage } from "./PaymentPage";

export function PaymentsSection({ user }: {
    user: AuthenticatedUser;
}) {
    const { page, busy, confirm } = usePendingPayments(user);
    return (
        <>
            {page.error && <p role="alert" className="text-red-700">{page.error}</p>}
            <PaymentPage
                registrations={page.items}
                loading={page.loading}
                pagination={page}
                onConfirmPayment={confirm}
                busy={busy}
            />
        </>
    );
}
