import { loadPublicData } from "../../../entities/catalog/index.ts";
import type { EventRecord } from "../../../entities/catalog/index.ts";
import { useServerPage } from "../../../shared/api/useServerPage.ts";
import { getEventRegistrationsPage } from "../../../entities/registration/index.ts";
import { useState, useEffect } from "react";
import { formatActionError } from "../../../shared/lib/errors.ts";
import { confirmEventRegistrationPayment } from "../../../features/confirm-payment/index.ts";
import { PaymentPage } from "./PaymentPage.tsx";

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

export interface PaymentsSectionProps {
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
            currentPage={paymentsPage.page}
            totalPages={paymentsPage.totalPages}
            totalItems={paymentsPage.totalItems}
            onPageChange={paymentsPage.setPage}
            onConfirmPayment={(registrationId) => void confirmPayment(registrationId)}
        />
    );
}
