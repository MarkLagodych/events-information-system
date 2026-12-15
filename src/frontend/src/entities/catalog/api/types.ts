export type BackendCategory = {
    id: number;
    name: string;
    parentId: number | null;
};

export type BackendEvent = {
    id: number;
    title: string;
    description: string;
    startsAt: string;
    endsAt: string;
    capacity: number | null;
    advancePaymentRequired: boolean;
    status: "PENDING" | "APPROVED" | "REJECTED";
    fees: { id: number; name: string; price: number; }[];
    organizerId: string;
    categoryId: number;
    venueId: number;
};

export type BackendVenue = {
    id: number;
    name: string;
    address: string;
    description: string;
    proposedById?: string;
    reviewedById?: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED";
};
