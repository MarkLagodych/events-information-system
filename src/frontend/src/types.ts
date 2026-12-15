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

export type TicketType = { id?: number; name: string; price: string };
export type EventReview = {
    id: string;
    reviewId?: number;
    author: string;
    authorId: string;
    rating: number | null;
    comment: string;
    commentId: number | null;
};
export type EventRecord = {
    id: string;
    title: string;
    category: string;
    categoryId: number;
    start: string;
    end: string;
    venue: string;
    venueId: number;
    address: string;
    capacity: number | null;
    attendees: number;
    advancePaymentRequired: boolean;
    ticketTypes: TicketType[];
    price: string;
    status: string;
    organizer: string;
    description: string;
    rating: number | null;
    reviews: EventReview[];
    owner?: string;
    rejectionReason?: string | null;
};

export type EventCreateData = {
    title: string;
    category: CategoryRecord | null;
    start: string;
    end: string;
    venue: string;
    venueId: number | null;
    capacity: number | null;
    advancePaymentRequired: boolean;
    ticketTypes: TicketType[];
    description: string;
    address?: string;
    price?: string;
};

export type CategoryRecord = {
    id: number;
    name: string;
    parent: number | null;
    children: number[];
};
export type VenueRecord = {
    id: number;
    name: string;
    address: string;
    description: string;
    status: string;
};
export type UserRecord = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};
export type AuthenticatedUser = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};

export type ApiResponse<T> = {
    data?: { details?: T };
    error?: { message?: string; details?: unknown };
};

export interface PageParams {
    page: number;
    pageSize: number;
}

export interface PageResult<T> {
    items: T[];
    page: number;
    totalPages: number;
    totalItems: number;
}

export type ServerPage<T> = PageResult<T> & {
    error: string;
    loading: boolean;
    setPage: (page: number) => void;
    reload: () => void;
};

export type EventFeedbackPage = ServerPage<EventReview>;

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
    fees: { id: number; name: string; price: number }[];
    organizerId: string;
    categoryId: number;
    venueId: number;
};
export type BackendVenue = {
    id: number;
    name: string;
    address: string;
    description: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
};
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
export type BackendUser = UserRecord;
export type BackendRegistration = {
    id: number;
    eventId: number;
    eventFeeId: number | null;
    paymentConfirmedAt: string | null;
};
export type BackendEventRegistration = {
    id: number;
    registeredAt: string;
    paymentConfirmedAt: string | null;
    eventFeeId: number | null;
    eventId: number;
    userId: string;
    userLogin: string;
    eventTitle: string;
};
export type BackendEventRegistrationCount = {
    count: number;
};
export type Credentials = { email: string; login: string; password: string };
