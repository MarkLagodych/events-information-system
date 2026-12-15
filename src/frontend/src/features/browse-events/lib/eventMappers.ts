import type { EventRecord, EventFeedbackResponse, CategoryRecord } from "../../../entities/catalog/index.ts";
import type { AuthenticatedUser, UserRecord } from "../../../entities/user/index.ts";
import { categoryAndDescendantIds } from "../../../entities/catalog/index.ts";

function calculateAverageRating(ratings: Array<number | null>): number | null {
    const nonNullRatings = ratings.filter((rating): rating is number => rating != null);
    return nonNullRatings.length === 0
        ? null
        : nonNullRatings.reduce((total, rating) => total + rating, 0) /
        nonNullRatings.length;
}

function matchesSearchQuery(
    event: EventRecord,
    normalizedQuery: string,
): boolean {
    const searchableText =
        `${event.title} ${event.category} ${event.venue} ${event.address} ${event.description}`
            .toLowerCase();
    return searchableText.includes(normalizedQuery);
}

export function mapEventFeedback(
    { comments, reviews }: EventFeedbackResponse,
    user: AuthenticatedUser | null,
    loginById: Map<string, string>,
) {
    const resolveAuthor = (authorId: string) =>
        authorId === user?.id ? user.login : loginById.get(authorId) ?? "Attendee";

    const feedback = [
        ...reviews.map((review) => ({
            id: `review-${review.id}`,
            reviewId: review.id,
            authorId: review.authorId,
            author: resolveAuthor(review.authorId),
            rating: review.rating,
            comment: "",
            commentId: null,
        })),
        ...comments.map((comment) => ({
            id: `comment-${comment.id}`,
            authorId: comment.authorId,
            author: resolveAuthor(comment.authorId),
            rating: null,
            comment: comment.body,
            commentId: comment.id,
        })),
    ];

    const rating = calculateAverageRating(
        feedback.map((item) => item.rating),
    );
    return { feedback, rating };
}

export function resolveDisplayEvents(
    events: EventRecord[],
    user: AuthenticatedUser | null,
    users: UserRecord[],
): EventRecord[] {
    const userLoginsById = new Map(
        users.map((item) => [item.id, item.login] as const),
    );
    return events.map((event) => {
        const organizer = user && event.owner === user.id
            ? user.login
            : event.owner
                ? userLoginsById.get(event.owner)
                : undefined;
        return organizer ? { ...event, organizer } : event;
    });
}

export function filterVisibleEvents(
    displayEvents: EventRecord[],
    query: string,
    category: CategoryRecord | null,
    categories: CategoryRecord[],
    canModerate: boolean,
): EventRecord[] {
    const normalizedQuery = query.toLowerCase();
    const matchingCategoryIds = category == null
        ? null
        : categoryAndDescendantIds(category, categories);

    return displayEvents.filter((event) =>
        matchesSearchQuery(event, normalizedQuery) &&
        (matchingCategoryIds == null ||
            matchingCategoryIds.has(event.categoryId)) &&
        (event.status === "Approved" || canModerate)
    );
}
