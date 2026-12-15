import { loadPublicData } from "../../../entities/catalog";
import type { EventRecord } from "../../../entities/catalog";
import { useServerPage } from "../../../shared/api/useServerPage";
import { getEventRegistrationsPage } from "../../../entities/registration";
import { useState, useEffect } from "react";
import { formatActionError } from "../../../shared/lib/errors";
import { confirmEventRegistrationPayment } from "../../../features/confirm-payment";
import { PaymentPage } from "./PaymentPage";

function extractPaidFeeIds(
    publicEvents: Awaited<ReturnType<typeof loadPublicData>>["events"],
): Set<number> {
    return new Set(
        publicEvents.flatMap((event) =>
            event.advancePaymentRequired
                ? event.fees
                    .filter((fee) => fee.price > 0)
                    .map((fee) => fee.id)
                : []
        ),
    );
}

interface PaymentsSectionProps {
    events: EventRecord[];
    onFlash: (message: string) => void;
}

export function PaymentsSection({ events, onFlash }: PaymentsSectionProps) {
    const paymentsPage = useServerPage(getEventRegistrationsPage, 10);
    const [paidFeeIds, setPaidFeeIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        let active = true;
        loadPublicData()
            .then((publicData) => {
                if (!active) return;
                setPaidFeeIds(extractPaidFeeIds(publicData.events));
            })
            .catch((error: unknown) => {
                if (active) {
                    onFlash(formatActionError("Could not load payments", error));
                }
            });

        return () => {
            active = false;
        };
    }, [onFlash]);

    useEffect(() => {
        if (paymentsPage.error) {
            onFlash(
                formatActionError("Could not load payments", paymentsPage.error),
            );
        }
    }, [paymentsPage.error, onFlash]);

    async function confirmPayment(registrationId: number) {
        try {
            await confirmEventRegistrationPayment(registrationId);
            paymentsPage.reload();
            onFlash("Payment confirmed.");
        } catch (error) {
            onFlash(formatActionError("Could not confirm payment", error));
        }
    }

    return (
        <PaymentPage
            registrations={paymentsPage.items}
            loading={paymentsPage.loading}
            events={events}
            paidFeeIds={paidFeeIds}
            pagination={paymentsPage}
            onConfirmPayment={(registrationId) => void confirmPayment(registrationId)}
        />
    );
}
