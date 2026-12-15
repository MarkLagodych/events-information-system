import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { BackendEventRegistration } from "../../../entities/registration/index.ts";
import { formatEventDate } from "../../../entities/catalog/index.ts";
import { cardClass } from "../../../shared/ui/styles.ts";
import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading.tsx";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination.tsx";

type PaymentPageProps = {
    registrations: BackendEventRegistration[];
    loading: boolean;
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    paidFeeIds: Set<number>;
    events: Array<{
        id: string;
        title: string;
        start: string;
        ticketTypes: Array<{ id?: number; name: string; price: string; }>;
    }>;
    onConfirmPayment: (registrationId: number) => void;
};

function getPaymentDetails(
    registration: BackendEventRegistration,
    events: PaymentPageProps["events"],
) {
    const event = events.find((item) => item.id === String(registration.eventId));
    const ticket = event?.ticketTypes.find((item) => item.id === registration.eventFeeId);

    return {
        eventTitle: event?.title || registration.eventTitle || `Event #${registration.eventId}`,
        eventStart: event?.start,
        ticketName: ticket?.name,
        amount: ticket?.price === "Free" ? null : ticket?.price,
    };
}

function PendingPayment(
    { registration, events, onConfirmPayment }: {
        registration: BackendEventRegistration;
        events: PaymentPageProps["events"];
        onConfirmPayment: (registrationId: number) => void;
    },
) {
    const details = getPaymentDetails(registration, events);

    return (
        <>
            <td className="px-5 py-4">
                <span className="font-bold">
                    {registration.userLogin}
                </span>
            </td>
            <td className="px-5 py-4">
                <span className="block font-bold">
                    {details.eventTitle}
                </span>
                {details.eventStart && (
                    <span className="mt-1 block text-xs text-slate-500">
                        {formatEventDate(details.eventStart)}
                    </span>
                )}
            </td>
            <td className="px-5 py-4 text-slate-600">
                {details.ticketName ||
                    "Paid ticket"}
            </td>
            <td className="px-5 py-4 font-black text-slate-900">
                {details.amount ||
                    "Amount unavailable"}
            </td>
            <td className="px-5 py-4">
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                    Payment pending
                </span>
            </td>
            <td className="px-5 py-4 text-right">
                <Button
                    type="button"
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
    currentPage,
    totalPages,
    totalItems,
    onPageChange,
    events,
    paidFeeIds,
    onConfirmPayment,
}: PaymentPageProps) {
    const pendingPayments = registrations.filter((registration) =>
        registration.eventFeeId != null &&
        registration.paymentConfirmedAt == null &&
        paidFeeIds.has(registration.eventFeeId)
    );

    return (
        <>
            <SectionHeading
                eyebrow="Administrator"
                title="Payments"
                text="Review and confirm pending payments for paid event registrations."
                action={null}
            />
            <section className={`${cardClass} overflow-hidden`}>
                {pendingPayments.length > 0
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
                                    {pendingPayments.map((registration) => (
                                        <tr key={registration.id}>
                                            <PendingPayment
                                                registration={registration}
                                                events={events}
                                                onConfirmPayment={onConfirmPayment}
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
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    onPageChange={onPageChange}
                />
            </section>
        </>
    );
}
