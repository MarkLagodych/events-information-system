import { UserLink } from "../../../entities/user";
import type { Pagination } from "../../../shared/api/types";
import { Button } from "../../../shared/ui/atoms/Button";
import type { PendingPaymentRecord } from "../../../features/confirm-payment";
import { formatEventDate } from "../../../entities/catalog";
import { cardClass } from "../../../shared/ui/styles";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";

type PaymentPageProps = {
    registrations: PendingPaymentRecord[];
    loading: boolean;
    pagination: Pagination;
    onConfirmPayment: (registrationId: number) => void;
    busy: boolean;
};

function PendingPayment(
    { registration, onConfirmPayment, busy }: {
        registration: PendingPaymentRecord;
        onConfirmPayment: (registrationId: number) => void;
        busy: boolean;
    },
) {
    const amount = new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "EUR",
        },
    ).format(registration.amount);

    return (
        <>
            <td className="px-5 py-4">
                <span className="font-bold">
                    <UserLink id={registration.userId} name={registration.userLogin} />
                </span>
            </td>
            <td className="px-5 py-4">
                <span className="block font-bold">
                    {registration.eventTitle}
                </span>
                {registration.startsAt && (
                    <span className="mt-1 block text-xs text-slate-500">
                        {formatEventDate(registration.startsAt)}
                    </span>
                )}
            </td>
            <td className="px-5 py-4 text-slate-600">
                {registration.ticketName}
            </td>
            <td className="px-5 py-4 font-black text-slate-900">
                {amount}
            </td>
            <td className="px-5 py-4">
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                    Payment pending
                </span>
            </td>
            <td className="px-5 py-4 text-right">
                <Button
                    type="button"
                    disabled={busy}
                    onClick={() => onConfirmPayment(registration.id)}
                    variant="primary"
                >
                    Confirm Payment
                </Button>
            </td>
        </>
    );
}

export function PaymentPage({
    registrations,
    loading,
    pagination,
    onConfirmPayment,
    busy,
}: PaymentPageProps) {
    return (
        <>
            <SectionHeading
                eyebrow="Event Management"
                title="Payments"
                text="Review and confirm pending payments for paid event registrations."
                action={null}
            />
            <section className={`${cardClass} overflow-hidden`}>
                {registrations.length > 0
                    ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">User</th>
                                        <th className="px-5 py-4">Event</th>
                                        <th className="px-5 py-4">Ticket</th>
                                        <th className="px-5 py-4">Amount</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {registrations.map((registration) => (
                                        <tr key={registration.id}>
                                            <PendingPayment
                                                registration={registration}
                                                onConfirmPayment={onConfirmPayment}
                                                busy={busy}
                                            />
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                    : (
                        <p className="p-10 text-center text-sm text-slate-500">
                            {loading
                                ? "Loading payments..."
                                : "No paid registrations are waiting for payment confirmation."}
                        </p>
                    )}
                <PaginationControls
                    pagination={pagination}
                />
            </section>
        </>
    );
}
