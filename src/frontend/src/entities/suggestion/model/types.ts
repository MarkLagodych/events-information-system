export type SuggestionDraft = {
    kind: "venue" | "category";
    name: string;
    address?: string;
    description?: string;
    parent?: string;
    parentId?: number | null;
};

export type Suggestion = SuggestionDraft & {
    id: string;
    requestId: number;
    requestType: "category" | "venue";
    proposedById?: string;
    reviewedById?: string | null;
    status?: string;
    rejectionReason?: string | null;
};

export type PendingSuggestion = {
    id: string;
    kind: "venue" | "category";
    name: string;
    address?: string;
    parent?: string;
    status: string;
    rejectionReason?: string | null;
};
