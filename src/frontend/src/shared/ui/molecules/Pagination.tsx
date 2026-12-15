import type { Pagination } from "../../api/types";
import { buttonSecondary } from "../styles";

export function PaginationControls({ pagination }: { pagination: Pagination }) {
    const { page: currentPage, totalPages, totalItems, setPage: onPageChange } = pagination;

    const buttonClass = `${buttonSecondary} disabled:cursor-not-allowed disabled:opacity-50`;

    return (
        <div
            className={"flex flex-wrap items-center justify-between gap-3 " +
                "border-t border-slate-200 px-5 py-3 text-sm text-slate-600"}
        >
            <p>
                Page {currentPage} of {totalPages} ({totalItems} total)
            </p>
            <div className="flex gap-2">
                <button
                    className={buttonClass}
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    type="button"
                >
                    Previous
                </button>
                <button
                    className={buttonClass}
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    type="button"
                >
                    Next
                </button>
            </div>
        </div>
    );
}
