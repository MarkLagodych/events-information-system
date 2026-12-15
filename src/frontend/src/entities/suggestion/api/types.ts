import type { BackendVenue, BackendEvent } from "../../catalog/@x/suggestion.ts";

export type BackendVenueRequest = BackendVenue & {
    rejectionReason: string | null;
    proposedById: string;
    reviewedById: string | null;
};

export type BackendCategoryRequest = {
    id: number;
    name: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    parentId: number | null;
    proposedById: string;
    rejectionReason: string | null;
};

export type BackendEventRequest = BackendEvent & {
    rejectionReason: string | null;
    reviewedById: string | null;
};
