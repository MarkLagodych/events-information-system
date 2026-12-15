import { useEffect, useState } from "react";
import type { EventRecord } from "../../../entities/catalog";
import { getAllEventRegistrations, getEventRegistrations } from "../../../entities/registration";
import type { BackendEventRegistration } from "../../../entities/registration";
import type { AuthenticatedUser } from "../../../entities/user";
import { useLocalPage } from "../../../shared/api/useLocalPage";
import { formatActionError } from "../../../shared/lib/errors";
import { confirmEventRegistrationPayment } from "../api/paymentApi";

export function usePendingPayments({ events, user, onFlash }: { events: EventRecord[]; user: AuthenticatedUser; onFlash: (message: string) => void; }) {
    const [registrations, setRegistrations] = useState<BackendEventRegistration[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [revision, setRevision] = useState(0);
    const [busy, setBusy] = useState<number | null>(null);
    const eligible = events.filter(event => event.advancePaymentRequired && (user.role === "ADMIN" || user.role === "MODERATOR" || event.owner === user.id));
    const eligibleIds = eligible.map(event => event.id).join(",");
    const paidFeeIds = new Set(eligible.flatMap(event => event.ticketTypes.flatMap(ticket => ticket.id != null && ticket.price !== "Free" ? [ticket.id] : [])));
    useEffect(() => {
        let active = true;
        setLoading(true); setError("");
        const request = user.role === "ADMIN" ? getAllEventRegistrations() : Promise.all(eligibleIds.split(",").filter(Boolean).map(getEventRegistrations)).then(pages => pages.flat());
        request.then(items => { if (active) setRegistrations(items); }).catch((error: unknown) => { if (active) { setError(formatActionError("Could not load payments", error)); } }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [eligibleIds, user.id, user.role, revision, onFlash]);
    const pending = registrations.filter(item => item.eventFeeId != null && item.paymentConfirmedAt == null && paidFeeIds.has(item.eventFeeId));
    const page = useLocalPage(pending, 10, `${user.id}:${user.role}`);
    async function confirm(id: number) {
        if (busy !== null) return;
        setBusy(id);
        try { await confirmEventRegistrationPayment(id); setRegistrations(previous => previous.filter(item => item.id !== id)); setRevision(n => n + 1); onFlash("Payment confirmed."); }
        catch (error) { onFlash(formatActionError("Could not confirm payment", error)); }
        finally { setBusy(null); }
    }
    return { page, eligible, loading, error, busy: busy !== null, confirm, canConfirm: (item: BackendEventRegistration) => user.role !== "USER" || item.userId === user.id };
}
