import { useLocalPage } from "../../../shared/api/useLocalPage";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination";
import type { PendingSuggestion } from "../../../entities/suggestion";
import { cardClass } from "../../../shared/ui/styles";

export function PendingRequests({ requests, loading, error }: {
    requests: PendingSuggestion[];
    loading: boolean;
    error: string;
}) {
    const page = useLocalPage(requests, 10);
    return (
        <section className={`${cardClass} p-6`}>
            <h2 className="text-xl font-black">
                Your Pending Requests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
                Only your requests awaiting moderator review are shown here.
            </p>
            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            <div className="mt-4 space-y-3">
                {page.items.map((request) => (
                    <article
                        key={request.id}
                        className={`rounded-xl border p-4 ${
                            request.status === "Approved"
                                ? "border-emerald-300 bg-emerald-50"
                                : request.status === "Rejected"
                                ? "border-rose-300 bg-rose-50"
                                : "border-amber-300 bg-amber-50"
                        }`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-bold uppercase text-emerald-700">
                                    {request.kind === "venue" ? "Venue" : "Category"}
                                </p>
                                <h3 className="mt-1 font-black">
                                    {request.parent
                                        ? `${request.parent} / ${request.name}`
                                        : request.name}
                                </h3>
                            </div>
                            <span
                                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                    request.status === "Approved"
                                        ? "bg-emerald-100 text-emerald-700"
                                        : request.status === "Rejected"
                                        ? "bg-rose-100 text-rose-700"
                                        : "bg-amber-100 text-amber-700"
                                }`}
                            >
                                {request.status}
                            </span>
                        </div>
                        {request.address && (
                            <p className="mt-1 text-sm text-slate-600">
                                {request.address}
                            </p>
                        )}
                        {request.status === "Rejected" && (
                            <div className="mt-3 rounded-lg border border-rose-200 bg-white/70 p-3 text-sm">
                                <p className="font-bold text-rose-700">
                                    Rejected
                                </p>
                                <p className="mt-1 text-rose-700">
                                    {request.rejectionReason?.trim() ||
                                        "The moderator did not provide a rejection reason."}
                                </p>
                            </div>
                        )}
                    </article>
                ))}
                {!loading && requests.length === 0 && !error && (
                    <p className="py-5 text-sm text-slate-500">
                        You have no pending venue or category requests.
                    </p>
                )}
                {loading && (
                    <p className="py-5 text-sm text-slate-500">
                        Loading your requests...
                    </p>
                )}
            </div>
            <PaginationControls pagination={page} />
        </section>
    );
}
