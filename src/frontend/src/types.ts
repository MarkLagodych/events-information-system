export type SuggestionDraft = {
    kind: "venue" | "category" | "subcategory";
    name: string;
    address?: string;
    description?: string;
    parent?: string;
};

export type Suggestion = SuggestionDraft & { id: string };
export type CategoryEditor = {
    mode: "add-category" | "edit-category" | "add-subcategory";
    category: string;
    parent: string;
};

export type TicketType = { id?: number; name: string; price: string };
export type EventReview = { id: string; author: string; rating: number; comment: string };
export type EventRecord = {
    id: string;
    title: string;
    category: string;
    subcategory: string;
    start: string;
    end: string;
    venue: string;
    address: string;
    capacity: number | null;
    attendees: number;
    ticketTypes: TicketType[];
    price: string;
    status: string;
    organizer: string;
    description: string;
    emoji: string;
    rating: number | null;
    reviews: EventReview[];
    owner?: string;
};

export type EventCreateData = {
    title: string;
    category: string;
    subcategory: string;
    start: string;
    end: string;
    venue: string;
    capacity: number | null;
    ticketTypes: TicketType[];
    description: string;
    organizer?: string;
    emoji?: string;
    address?: string;
    price?: string;
};

export type CategoryRecord = { name: string; children: string[] };
export type VenueRecord = {
    id: number;
    name: string;
    address: string;
    description: string;
    status: string;
};
export type UserRecord = { id: number; name: string; email: string; role: string; active: boolean };
export type AuthenticatedUser = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};

export type ApiResponse<T> = {
    data?: { details?: T };
    error?: { message?: string };
};

export type BackendCategory = { id: number; name: string; parentId: number | null };
export type BackendEvent = {
    id: number;
    title: string;
    description: string;
    startsAt: string;
    endsAt: string;
    capacity: number | null;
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
export type BackendRegistration = { eventId: number };
export type Credentials = { email: string; login: string; password: string };
