import type { BackendEventRegistration } from "../types.ts";
import { formatEventDate } from "../services/eventMapper.ts";
import { SectionHeading } from "./EventBrowsePages.tsx";
import { buttonPrimary, cardClass } from "./ui.tsx";

type PaymentPageProps = {
    registrations: BackendEventRegistration[];
    loading: boolean;
    paidFeeIds: Set<number>;
    events: Array<{
        id: string;
        title: string;
        start: string;
        ticketTypes: Array<{ id?: number; name: string; price: string }>;
    }>;
    onConfirmPayment: (registrationId: number) => void;
};

export function PaymentPage({
    registrations,
    loading,
    events,
    paidFeeIds,
    onConfirmPayment,
}: PaymentPageProps) {
    const pendingPayments = registrations.filter((registration) =>
        registration.eventFeeId != null &&
        registration.paymentConfirmedAt == null &&
        paidFeeIds.has(registration.eventFeeId)
    );

    function getPaymentDetails(registration: BackendEventRegistration) {
        const event = events.find((item) =>
            item.id === String(registration.eventId)
        );
        const ticket = event?.ticketTypes.find(
            (item) => item.id === registration.eventFeeId,
        );
        return {
            eventTitle: event?.title || registration.eventTitle ||
                `Event #${registration.eventId}`,
            eventStart: event?.start,
            ticketName: ticket?.name,
            amount: ticket?.price === "Free" ? null : ticket?.price,
        };
    }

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
                                    {pendingPayments.map((registration) => {
                                        const details = getPaymentDetails(
                                            registration,
                                        );
                                        return (
                                            <tr key={registration.id}>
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
                                                            {formatEventDate(
                                                                details
                                                                    .eventStart,
                                                            )}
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
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onConfirmPayment(
                                                                registration.id,
                                                            )}
                                                        className={buttonPrimary}
                                                    >
                                                        Confirm Payment
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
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
            </section>
        </>
    );
}
