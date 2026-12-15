import type { ServerPage } from "../../../shared/api/types";

export type TicketType = { id?: number; name: string; price: string; };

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
    reviewedById?: string | null;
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
    proposedById?: string;
    reviewedById?: string | null;
};

export type EventFeedbackPage = ServerPage<EventReview>;
