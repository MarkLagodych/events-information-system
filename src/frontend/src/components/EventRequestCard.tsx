import { EventRecord } from "../types.ts";
import { formatEventDate } from "../services/eventMapper.ts";
import { buttonSecondary } from "./utils.tsx";

export function EventRequestCard(
    { request, canEdit, onEdit, onDelete }: {
        request: EventRecord;
        canEdit: () => boolean;
        onEdit: () => void;
        onDelete: () => void;
    },
) {
    return (
        <article
            className={`rounded-2xl border p-5 shadow-sm ${
                request.status === "Approved"
                    ? "border-emerald-300 bg-emerald-50"
                    : request.status === "Rejected"
                    ? "border-rose-300 bg-rose-50"
                    : "border-amber-300 bg-amber-50"
            }`}
        >
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="min-w-0 flex-1 font-black">{request.title}</h2>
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
            <p className="mt-1 text-sm text-slate-500">
                {formatEventDate(request.start)}
            </p>
            {request.status === "Rejected" && (
                <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm">
                    <p className="font-bold text-rose-700">Rejected</p>
                    <p className="mt-1 text-rose-700">
                        {request.rejectionReason?.trim() ||
                            "The moderator did not provide a rejection reason."}
                    </p>
                </div>
            )}
            {request.status === "Rejected" && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {canEdit() && (
                        <button
                            type="button"
                            onClick={onEdit}
                            className={buttonSecondary}
                        >
                            Edit
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onDelete}
                        className={buttonSecondary}
                    >
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}
