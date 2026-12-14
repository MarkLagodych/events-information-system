import { categoryAndDescendantIds, categoryPath, flattenCategories } from "../services/category.ts";
import { toEventRecord } from "../services/eventMapper.ts";
import {
    AuthenticatedUser,
    CategoryRecord,
    EventRecord,
    UserRecord,
    VenueRecord,
} from "../types.ts";
import { formatStatus, indexCatalogLookups } from "./helpers.ts";
import { EventFeedbackResponse, PublicDataResponse } from "./types.ts";

function buildCategoryHierarchy(
    rawCategories: PublicDataResponse["categories"],
) {
    const childrenByParentId = new Map<number, number[]>();
    for (const item of rawCategories) {
        if (item.parentId == null) continue;

        const children = childrenByParentId.get(item.parentId) ?? [];
        children.push(item.id);
        childrenByParentId.set(item.parentId, children);
    }

    const categoryRecords: CategoryRecord[] = rawCategories.map((item) => ({
        id: item.id,
        name: item.name,
        parent: item.parentId,
        children: childrenByParentId.get(item.id) ?? [],
    }));
    const categoryRecordsById = new Map(
        categoryRecords.map((item) => [item.id, item] as const),
    );
    const categoryNames = new Map(
        categoryRecords.map((item) =>
            [
                item.id,
                categoryPath(item, categoryRecordsById),
            ] as const
        ),
    );
    const categoryIds = Object.fromEntries(
        categoryRecords.map((item) => [
            categoryNames.get(item.id) ?? item.name,
            item.id,
        ]),
    );
    const categories = flattenCategories(categoryRecords);

    return { categoryNames, categoryIds, categories };
}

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

export function mapCatalogData(publicData: PublicDataResponse) {
    const { categoriesById, venuesById } = indexCatalogLookups(publicData);
    const { categoryNames, categoryIds, categories } = buildCategoryHierarchy(
        publicData.categories,
    );
    const venues: VenueRecord[] = publicData.venues.map((venue) => ({
        ...venue,
        status: formatStatus(venue.status),
    }));
    const events: EventRecord[] = publicData.events.map((event) =>
        toEventRecord(event, categoriesById, venuesById)
    );

    return {
        categoriesById,
        venuesById,
        categoryNames,
        categoryIds,
        categories,
        venues,
        events,
    };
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
