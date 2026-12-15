package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.comment.args.*;
import cz.vut.iis26.eventsis.domain.event.args.*;
import cz.vut.iis26.eventsis.domain.review.args.*;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;

/** Each test exercises a SEQUENCE against the same stateful repository-port fixture. */
class EventLifecycleScenarioTest {
    private static final Pageable PAGEABLE = PageRequest.of(0, 20);

    private EventWorkflowFixture f;

    @BeforeEach void setUp() {
        f = new EventWorkflowFixture();
    }

    private PatchEventArgs patch(Long id, String title) {
        return new PatchEventArgs(
            id, title, null, null, null, null, null,
            null, null, null, null, null, null
        );
    }

    @Test void organizerCreatesModeratorApprovesPublicCanBrowse() {
        var created = f.create(2, false);

        assertEquals(ApprovalStatus.PENDING, created.getStatus());
        assertTrue(f.eventService.getAllApproved(null, PAGEABLE).isEmpty());

        f.approve(created.getId());

        assertEquals(
            ApprovalStatus.APPROVED,
            f.eventService.getApprovedById(created.getId()).getStatus()
        );

        assertEquals(1,
            f.eventService.getAllApproved(null, PAGEABLE)
                .getNumberOfElements());

        assertEquals(
            EventWorkflowFixture.MODERATOR,
            f.events.get(created.getId()).getReviewedById()
        );
    }

    @Test void pendingEventCannotAcceptAttendeesThenApprovalEnablesRegistration() {
        long eventId = f.create(5, false).getId();

        assertThrows(IllegalFieldValueException.class,
            () -> f.register(eventId, null, OTHER));

        assertTrue(f.registrations.isEmpty());

        f.approve(eventId);

        assertEquals(
            eventId,
            f.register(eventId, null, OTHER).getEventId()
        );

        assertEquals(1, f.registrations.size());
    }

    @Test void fullFreeEventCancelFreesSpaceAndSecondUserCanRegister() {
        long eventId = f.create(1, false).getId();
        f.approve(eventId);

        var first = f.register(eventId, null, OTHER);

        assertThrows(ResourceConflictException.class,
            () -> f.register(
                eventId, null, EventWorkflowFixture.PARTICIPANT_2
            ));

        assertEquals(1, f.registrations.size());

        f.asAttendee();
        f.registrationService.cancelEventRegistration(first.getId());

        assertTrue(f.registrations.isEmpty());

        var second = f.register(
            eventId, null, EventWorkflowFixture.PARTICIPANT_2
        );

        assertEquals(
            EventWorkflowFixture.PARTICIPANT_2,
            second.getUserId()
        );
    }

    @Test void duplicateRegistrationRejectedUntilCancelledThenReregisterAllowed() {
        long eventId = f.create(3, false).getId();
        f.approve(eventId);

        var first = f.register(eventId, null, OTHER);

        assertThrows(ResourceConflictException.class,
            () -> f.register(eventId, null, OTHER));

        assertEquals(1, f.registrations.size());

        f.asAttendee();
        f.registrationService.cancelEventRegistration(first.getId());

        assertNotEquals(
            first.getId(),
            f.register(eventId, null, OTHER).getId()
        );

        assertEquals(1, f.registrations.size());
    }

    @Test void paidRegistrationConfirmsPaymentAndRepeatedConfirmationKeepsStoredState() {
        long eventId = f.create(3, true).getId();
        f.approve(eventId);

        var registered = f.register(eventId, 7L, OTHER);

        assertNull(registered.getPaymentConfirmedAt());

        f.asOrganizer();

        var paid = f.registrationService.confirmPayment(
            registered.getId()
        );

        assertNotNull(paid.getPaymentConfirmedAt());

        assertNotNull(
            f.registrationService
                .getEventRegistrationDetails(registered.getId())
                .getPaymentConfirmedAt()
        );

        // A real DB test must check repeated-confirmation persistence semantics.
        assertNotNull(
            f.registrationService.confirmPayment(registered.getId())
                .getPaymentConfirmedAt()
        );
    }

    @Test void paidRegistrationRequiresCorrectFeeThenCanConfirmAfterValidRegistration() {
        long id = f.create(2, true).getId();
        f.approve(id);

        assertThrows(IllegalFieldValueException.class,
            () -> f.register(id, null, OTHER));

        assertThrows(IllegalFieldValueException.class,
            () -> f.register(id, 999L, OTHER));

        assertTrue(f.registrations.isEmpty());

        var registered = f.register(id, 7L, OTHER);

        f.asOrganizer();

        assertNotNull(
            f.registrationService.confirmPayment(registered.getId())
                .getPaymentConfirmedAt()
        );
    }

    @Test void freeRegistrationCannotConfirmPaymentButCanCancel() {
        long id = f.create(3, false).getId();
        f.approve(id);

        var r = f.register(id, null, OTHER);

        f.asAttendee();

        assertThrows(IllegalFieldValueException.class,
            () -> f.registrationService.confirmPayment(r.getId()));

        assertNull(
            f.registrations.get(r.getId()).getPaymentConfirmedAt()
        );

        f.registrationService.cancelEventRegistration(r.getId());

        assertTrue(f.registrations.isEmpty());
    }

    @Test void foreignUserCannotConfirmOrCancelOtherUsersRegistration() {
        long id = f.create(3, true).getId();
        f.approve(id);

        var r = f.register(id, 7L, OTHER);

        f.as(EventWorkflowFixture.PARTICIPANT_2, UserRole.USER);

        assertThrows(UnauthorizedException.class,
            () -> f.registrationService.confirmPayment(r.getId()));

        assertThrows(UnauthorizedException.class,
            () -> f.registrationService.cancelEventRegistration(r.getId()));

        assertEquals(1, f.registrations.size());

        f.asOrganizer();

        assertNotNull(
            f.registrationService.confirmPayment(r.getId())
                .getPaymentConfirmedAt()
        );
    }

    @Test void organizerCanSeeAttendeesButOrdinaryStrangerCannot() {
        long id = f.create(4, false).getId();
        f.approve(id);

        f.register(id, null, OTHER);
        f.register(id, null, EventWorkflowFixture.PARTICIPANT_2);

        f.asOrganizer();

        assertEquals(2,
            f.registrationService.getEventRegistrations(id, PAGEABLE)
                .getNumberOfElements());

        f.asAttendee();

        assertThrows(UnauthorizedException.class,
            () -> f.registrationService.getEventRegistrations(id, PAGEABLE));

        assertEquals(1,
            f.registrationService.getUserOrAllEventRegistrations(true, PAGEABLE)
                .getNumberOfElements());
    }

    @Test void administratorCanInspectAndConfirmForeignPaidRegistration() {
        long id = f.create(5, true).getId();
        f.approve(id);

        var r = f.register(id, 7L, OTHER);

        f.asAdmin();

        assertEquals(1,
            f.registrationService.getUserOrAllEventRegistrations(false, PAGEABLE)
                .getNumberOfElements());

        assertEquals(
            OTHER,
            f.registrationService.getEventRegistrationDetails(r.getId())
                .getUserId()
        );

        assertNotNull(
            f.registrationService.confirmPayment(r.getId())
                .getPaymentConfirmedAt()
        );
    }

    @Test void ordinaryUserCannotSeeAllPrivateProposalsOrOtherOrganizersDraft() {
        var id = f.create(2, false).getId();

        f.asAttendee();

        assertThrows(UnauthorizedException.class,
            () -> f.eventService.getEventTicket(id));

        assertThrows(UnauthorizedException.class,
            () -> f.eventService.getUserOrAll(
                new GetUserOrAllEventsArgs(false, null),
                PAGEABLE
            ));

        f.asOrganizer();

        assertEquals(id, f.eventService.getEventTicket(id).getId());
    }

    @Test void editingApprovedEventResetsApprovalAndClosesRegistrationsUntilReapproved() {
        long id = f.create(3, false).getId();
        f.approve(id);

        f.asOrganizer();

        f.eventService.patchEvent(patch(id, "New title"));

        assertEquals(ApprovalStatus.PENDING, f.events.get(id).getStatus());

        assertTrue(
            f.eventService.getAllApproved(null, PAGEABLE).isEmpty()
        );

        assertThrows(IllegalFieldValueException.class,
            () -> f.register(id, null, OTHER));

        f.approve(id);

        assertEquals(
            "New title",
            f.eventService.getApprovedById(id).getTitle()
        );

        assertTrue(f.registrations.isEmpty());

        assertEquals(1,
            f.eventService.getAllApproved(null, PAGEABLE)
                .getNumberOfElements());
    }

    @Test void editingToTheSameValueKeepsApprovedStatus() {
        long id = f.create(3, false).getId();
        f.approve(id);

        f.asOrganizer();

        f.eventService.patchEvent(patch(id, "Lecture"));

        assertEquals(
            ApprovalStatus.APPROVED,
            f.events.get(id).getStatus()
        );

        f.register(id, null, OTHER);

        assertEquals(1, f.registrations.size());
    }

    @Test void eventWithRegistrationCannotChangeTitleOrBeDeletedUntilCancellation() {
        long id = f.create(3, false).getId();
        f.approve(id);

        var r = f.register(id, null, OTHER);

        f.asOrganizer();

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.patchEvent(patch(id, "Changed")));

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.deleteEvent(id));

        assertEquals("Lecture", f.events.get(id).getTitle());

        f.asAttendee();
        f.registrationService.cancelEventRegistration(r.getId());

        f.asOrganizer();
        f.eventService.deleteEvent(id);

        assertFalse(f.events.containsKey(id));
    }

    @Test void rejectedEventCannotBeApprovedOrRegisteredAgain() {
        long id = f.create(5, false).getId();

        f.asModerator();

        f.eventService.rejectEvent(
            new RejectEventArgs(id, "Invalid event")
        );

        assertEquals(
            ApprovalStatus.REJECTED,
            f.events.get(id).getStatus()
        );

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.approveEvent(id));

        assertThrows(IllegalFieldValueException.class,
            () -> f.register(id, null, OTHER));

        assertTrue(f.registrations.isEmpty());
    }

    @Test void rejectedEventEditedByOrganizerBecomesPendingAndMayBeApproved() {
        long id = f.create(3, false).getId();

        f.asModerator();

        f.eventService.rejectEvent(
            new RejectEventArgs(id, "Missing details")
        );

        f.asOrganizer();

        f.eventService.patchEvent(patch(id, "Updated lecture"));

        assertEquals(
            ApprovalStatus.PENDING,
            f.events.get(id).getStatus()
        );

        f.approve(id);

        assertEquals(
            ApprovalStatus.APPROVED,
            f.events.get(id).getStatus()
        );
    }

    @Test void foreignOrganizerCannotEditOrDeleteThenOwnerMayEdit() {
        long id = f.create(3, false).getId();

        f.asAttendee();

        assertThrows(UnauthorizedException.class,
            () -> f.eventService.patchEvent(patch(id, "Attack")));

        assertThrows(UnauthorizedException.class,
            () -> f.eventService.deleteEvent(id));

        f.asOrganizer();

        f.eventService.patchEvent(patch(id, "Owner edit"));

        assertEquals("Owner edit", f.events.get(id).getTitle());
    }

    @Test void capacityCannotBeSetToZeroAfterValidCreation() {
        long id = f.create(2, false).getId();

        f.asOrganizer();

        var invalid = new PatchEventArgs(
            id, null, null, null, null, 0, null,
            null, null, null, null, null, null
        );

        assertThrows(IllegalFieldValueException.class,
            () -> f.eventService.patchEvent(invalid));

        assertEquals(2, f.events.get(id).getCapacity());

        f.eventService.patchEvent(patch(id, "Still valid"));

        assertEquals("Still valid", f.events.get(id).getTitle());
    }

    @Test void cannotRemoveFeeByRequestingAdvancePaymentOnFreeEvent() {
        long id = f.create(5, false).getId();

        f.asOrganizer();

        var invalid = new PatchEventArgs(
            id, null, null, null, null, null, null,
            true, null, null, null, null, null
        );

        assertThrows(IllegalFieldValueException.class,
            () -> f.eventService.patchEvent(invalid));

        assertFalse(f.events.get(id).isAdvancePaymentRequired());

        f.approve(id);

        assertEquals(
            ApprovalStatus.APPROVED,
            f.events.get(id).getStatus()
        );
    }

    @Test void advancePaymentAfterStartIsRejectedEvenThoughRegistrationExists() {
        long id = f.create(3, true).getId();
        f.approve(id);

        var reg = f.register(id, 7L, OTHER);

        // Simulated time passage.
        f.finish(id);

        f.asOrganizer();

        assertThrows(ResourceConflictException.class,
            () -> f.registrationService.confirmPayment(reg.getId()));

        assertNull(
            f.registrations.get(reg.getId()).getPaymentConfirmedAt()
        );

        f.asAttendee();
        assertThrows(ResourceConflictException.class,
            () -> f.registrationService.cancelEventRegistration(reg.getId()));

        assertEquals(1, f.registrations.size());
    }

    @Test void completedEventAllowsCommentThenAuthorCanEditAndModeratorCanRemove() {
        f.seedFinishedApproved();

        f.asAttendee();

        var c = f.commentService.createComment(
            new CreateCommentArgs("Great event", 1L)
        );

        f.commentService.patchComment(
            new PatchCommentArgs(c.getId(), "Updated comment")
        );

        assertEquals(
            "Updated comment",
            f.commentService.getComments(1L, PAGEABLE)
                .getContent().getFirst().getBody()
        );

        f.asModerator();

        f.commentService.removeComment(c.getId());

        assertTrue(
            f.commentService.getComments(1L, PAGEABLE).isEmpty()
        );
    }

    @Test void completedEventCommentCannotBeEditedByForeignUserButAuthorCanDelete() {
        f.seedFinishedApproved();

        f.asAttendee();

        long id = f.commentService.createComment(
            new CreateCommentArgs("Comment", 1L)
        ).getId();

        f.as(EventWorkflowFixture.PARTICIPANT_2, UserRole.USER);

        assertThrows(UnauthorizedException.class,
            () -> f.commentService.patchComment(
                new PatchCommentArgs(id, "Hacked")
            ));

        assertThrows(UnauthorizedException.class,
            () -> f.commentService.removeComment(id));

        assertEquals("Comment", f.comments.get(id).getBody());

        f.asAttendee();
        f.commentService.removeComment(id);

        assertFalse(f.comments.containsKey(id));
    }

    @Test void completedEventAllowsOneReviewPerUserButAnotherAttendeeCanReview() {
        f.seedFinishedApproved();

        f.asAttendee();

        var first = f.reviewService.createReview(
            new CreateReviewArgs(4, 1L)
        );

        assertThrows(ResourceConflictException.class,
            () -> f.reviewService.createReview(
                new CreateReviewArgs(3, 1L)
            ));

        f.as(EventWorkflowFixture.PARTICIPANT_2, UserRole.USER);

        var second = f.reviewService.createReview(
            new CreateReviewArgs(5, 1L)
        );

        assertNotEquals(first.getId(), second.getId());

        assertEquals(2,
            f.reviewService.getAllReviews(1L, PAGEABLE)
                .getNumberOfElements());
    }

    @Test void reviewOwnerEditsAndDeletesThenMayReviewAgain() {
        f.seedFinishedApproved();

        f.asAttendee();

        var first = f.reviewService.createReview(
            new CreateReviewArgs(2, 1L)
        );

        f.reviewService.patchReview(
            new PatchReviewArgs(first.getId(), 5)
        );

        assertEquals(5, f.reviews.get(first.getId()).getRating());

        f.reviewService.deleteReview(first.getId());

        assertTrue(
            f.reviewService.getAllReviews(1L, PAGEABLE).isEmpty()
        );

        assertEquals(4,
            f.reviewService.createReview(
                new CreateReviewArgs(4, 1L)
            ).getRating());
    }

    @Test void anotherUserCannotEditOrDeleteReviewAndStateRemains() {
        f.seedFinishedApproved();

        f.asAttendee();

        long id = f.reviewService.createReview(
            new CreateReviewArgs(3, 1L)
        ).getId();

        f.as(EventWorkflowFixture.PARTICIPANT_2, UserRole.USER);

        assertThrows(UnauthorizedException.class,
            () -> f.reviewService.patchReview(
                new PatchReviewArgs(id, 1)
            ));

        assertThrows(UnauthorizedException.class,
            () -> f.reviewService.deleteReview(id));

        assertEquals(3, f.reviews.get(id).getRating());
    }

    @Test void feedbackForbiddenBeforeEndThenAllowedAfterEnd() {
        long id = f.create(5, false).getId();
        f.approve(id);

        f.asAttendee();

        assertThrows(ResourceConflictException.class,
            () -> f.commentService.createComment(
                new CreateCommentArgs("Too early", id)
            ));

        assertThrows(ResourceConflictException.class,
            () -> f.reviewService.createReview(
                new CreateReviewArgs(4, id)
            ));

        assertTrue(f.comments.isEmpty());
        assertTrue(f.reviews.isEmpty());

        f.finish(id);

        f.commentService.createComment(
            new CreateCommentArgs("Now fine", id)
        );

        f.reviewService.createReview(
            new CreateReviewArgs(4, id)
        );

        assertEquals(1, f.comments.size());
        assertEquals(1, f.reviews.size());
    }

    @Test void feedbackPreventsDeletingCompletedEventEvenIfNoRegistrations() {
        f.seedFinishedApproved();

        f.asAttendee();

        f.reviewService.createReview(new CreateReviewArgs(5, 1L));

        f.commentService.createComment(
            new CreateCommentArgs("Comment", 1L)
        );

        f.asOrganizer();

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.deleteEvent(1L));

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.patchEvent(patch(1L, "Retitled")));

        assertTrue(f.events.containsKey(1L));
    }

    @Test void childCategoryFilterIncludesEventThenOtherCategoryDoesNot() {
        long id = f.create(5, false).getId();
        f.approve(id);

        f.categories.put(2L, new CategoryModel(
            2L, "Root", ApprovalStatus.APPROVED, null, OWNER
        ));

        f.categories.put(3L, new CategoryModel(
            3L, "Education", ApprovalStatus.APPROVED, 2L, OWNER
        ));

        f.categories.put(9L, new CategoryModel(
            9L, "Music", ApprovalStatus.APPROVED, null, OWNER
        ));

        assertEquals(1,
            f.eventService.getAllApproved(2L, PAGEABLE)
                .getNumberOfElements());

        assertEquals(0,
            f.eventService.getAllApproved(9L, PAGEABLE)
                .getNumberOfElements());

        assertEquals(id,
            f.eventService.getAllApproved(3L, PAGEABLE)
                .getContent().getFirst().getId());
    }

    @Test void unapprovedCategoryAfterEventProposalBlocksApprovalUntilResolved() {
        long id = f.create(5, false).getId();

        f.categories.put(3L, new CategoryModel(
            3L, "Education", ApprovalStatus.PENDING, null, OWNER
        ));

        f.asModerator();

        assertThrows(ResourceConflictException.class,
            () -> f.eventService.approveEvent(id));

        assertEquals(
            ApprovalStatus.PENDING,
            f.events.get(id).getStatus()
        );

        f.categories.put(3L, new CategoryModel(
            3L, "Education", ApprovalStatus.APPROVED, null, OWNER
        ));

        f.eventService.approveEvent(id);

        assertEquals(
            ApprovalStatus.APPROVED,
            f.events.get(id).getStatus()
        );
    }

    @Test void missingOrUnapprovedVenuePreventsCreationThenApprovedVenueAllowsIt() {
        f.venues.remove(4L);

        assertThrows(ResourceNotFoundException.class,
            () -> f.create(2, false));

        f.venues.put(4L, new VenueModel(
            4L, "Hall", "Street 1", null,
            ApprovalStatus.PENDING, null, OWNER, null
        ));

        assertThrows(ResourceConflictException.class,
            () -> f.create(2, false));

        f.venues.put(4L, new VenueModel(
            4L, "Hall", "Street 1", null,
            ApprovalStatus.APPROVED, null, OWNER, ADMIN
        ));

        assertEquals(1L, f.create(2, false).getId());
        assertEquals(1, f.events.size());
    }

    @Test void approvedEventsArePaginated() {
        long firstId = f.create(5, false).getId();
        f.approve(firstId);

        long secondId = f.create(5, false).getId();
        f.approve(secondId);

        long thirdId = f.create(5, false).getId();
        f.approve(thirdId);

        var firstPage = f.eventService.getAllApproved(
            null, PageRequest.of(0, 2)
        );

        var secondPage = f.eventService.getAllApproved(
            null, PageRequest.of(1, 2)
        );

        assertEquals(2, firstPage.getNumberOfElements());
        assertEquals(1, secondPage.getNumberOfElements());

        assertEquals(3L, firstPage.getTotalElements());
        assertEquals(3L, secondPage.getTotalElements());

        assertEquals(2, firstPage.getTotalPages());
        assertEquals(2, secondPage.getTotalPages());

        assertEquals(firstId, firstPage.getContent().get(0).getId());
        assertEquals(secondId, firstPage.getContent().get(1).getId());
        assertEquals(thirdId, secondPage.getContent().getFirst().getId());

        assertTrue(firstPage.isFirst());
        assertTrue(firstPage.hasNext());
        assertFalse(firstPage.hasPrevious());

        assertTrue(secondPage.isLast());
        assertTrue(secondPage.hasPrevious());
        assertFalse(secondPage.hasNext());
    }

    @Test void paginationCountsOnlyApprovedEvents() {
        f.create(5, false);

        long approvedId = f.create(5, false).getId();
        f.approve(approvedId);

        f.create(5, false);

        var page = f.eventService.getAllApproved(
            null, PageRequest.of(0, 1)
        );

        assertEquals(1, page.getNumberOfElements());
        assertEquals(1L, page.getTotalElements());
        assertEquals(1, page.getTotalPages());

        assertEquals(
            approvedId,
            page.getContent().getFirst().getId()
        );

        assertFalse(page.hasNext());
    }

    @Test void outOfRangePageIsEmptyButPreservesTotalCount() {
        long id = f.create(5, false).getId();
        f.approve(id);

        var page = f.eventService.getAllApproved(
            null, PageRequest.of(5, 2)
        );

        assertTrue(page.isEmpty());

        assertEquals(5, page.getNumber());
        assertEquals(2, page.getSize());
        assertEquals(0, page.getNumberOfElements());
        assertEquals(1L, page.getTotalElements());
        assertEquals(1, page.getTotalPages());
    }

    @Test void emptyCatalogReturnsEmptyPage() {
        var page = f.eventService.getAllApproved(
            null, PageRequest.of(0, 10)
        );

        assertTrue(page.isEmpty());

        assertEquals(0L, page.getTotalElements());
        assertEquals(0, page.getTotalPages());
        assertEquals(0, page.getNumber());
        assertEquals(10, page.getSize());
    }

    @Test void eventRegistrationsArePaginated() {
        long id = f.create(5, false).getId();
        f.approve(id);

        var first = f.register(id, null, OTHER);

        var second = f.register(
            id, null, EventWorkflowFixture.PARTICIPANT_2
        );

        f.asOrganizer();

        var firstPage = f.registrationService.getEventRegistrations(
            id, PageRequest.of(0, 1)
        );

        var secondPage = f.registrationService.getEventRegistrations(
            id, PageRequest.of(1, 1)
        );

        assertEquals(2L, firstPage.getTotalElements());
        assertEquals(2L, secondPage.getTotalElements());
        assertEquals(2, firstPage.getTotalPages());
        assertEquals(2, secondPage.getTotalPages());

        assertEquals(1, firstPage.getNumberOfElements());
        assertEquals(1, secondPage.getNumberOfElements());

        assertEquals(
            first.getId(),
            firstPage.getContent().getFirst().getId()
        );

        assertEquals(
            second.getId(),
            secondPage.getContent().getFirst().getId()
        );
    }

    @Test void personalRegistrationPaginationExcludesOtherUsers() {
        long firstId = f.create(5, false).getId();
        f.approve(firstId);

        long secondId = f.create(5, false).getId();
        f.approve(secondId);

        f.register(firstId, null, OTHER);
        f.register(firstId, null, EventWorkflowFixture.PARTICIPANT_2);

        var last = f.register(secondId, null, OTHER);

        f.asAttendee();

        var page = f.registrationService.getUserOrAllEventRegistrations(
            true, PageRequest.of(1, 1)
        );

        assertEquals(2L, page.getTotalElements());
        assertEquals(2, page.getTotalPages());
        assertEquals(1, page.getNumberOfElements());

        assertEquals(last.getId(), page.getContent().getFirst().getId());
        assertEquals(OTHER, page.getContent().getFirst().getUserId());
    }

    @Test void commentsArePaginated() {
        f.seedFinishedApproved();

        f.asAttendee();

        var first = f.commentService.createComment(
            new CreateCommentArgs("First", 1L)
        );

        var second = f.commentService.createComment(
            new CreateCommentArgs("Second", 1L)
        );

        var firstPage = f.commentService.getComments(
            1L, PageRequest.of(0, 1)
        );

        var secondPage = f.commentService.getComments(
            1L, PageRequest.of(1, 1)
        );

        assertEquals(2L, firstPage.getTotalElements());
        assertEquals(2L, secondPage.getTotalElements());

        assertEquals(2, firstPage.getTotalPages());
        assertEquals(2, secondPage.getTotalPages());

        assertEquals(
            first.getId(),
            firstPage.getContent().getFirst().getId()
        );

        assertEquals(
            second.getId(),
            secondPage.getContent().getFirst().getId()
        );
    }

    @Test void reviewsArePaginated() {
        f.seedFinishedApproved();

        f.asAttendee();

        var first = f.reviewService.createReview(
            new CreateReviewArgs(4, 1L)
        );

        f.as(EventWorkflowFixture.PARTICIPANT_2, UserRole.USER);

        var second = f.reviewService.createReview(
            new CreateReviewArgs(5, 1L)
        );

        var firstPage = f.reviewService.getAllReviews(
            1L, PageRequest.of(0, 1)
        );

        var secondPage = f.reviewService.getAllReviews(
            1L, PageRequest.of(1, 1)
        );

        assertEquals(2L, firstPage.getTotalElements());
        assertEquals(2L, secondPage.getTotalElements());

        assertEquals(2, firstPage.getTotalPages());
        assertEquals(2, secondPage.getTotalPages());

        assertEquals(
            first.getId(),
            firstPage.getContent().getFirst().getId()
        );

        assertEquals(
            second.getId(),
            secondPage.getContent().getFirst().getId()
        );
    }

    @Test void eventRequestPaginationRespectsApprovalStatus() {
        long firstId = f.create(5, false).getId();

        long approvedId = f.create(5, false).getId();
        f.approve(approvedId);

        long secondId = f.create(5, false).getId();

        f.asOrganizer();

        var args = new GetUserOrAllEventsArgs(
            true, ApprovalStatus.PENDING
        );

        var firstPage = f.eventService.getUserOrAll(
            args, PageRequest.of(0, 1)
        );

        var secondPage = f.eventService.getUserOrAll(
            args, PageRequest.of(1, 1)
        );

        assertEquals(2L, firstPage.getTotalElements());
        assertEquals(2L, secondPage.getTotalElements());

        assertEquals(2, firstPage.getTotalPages());
        assertEquals(2, secondPage.getTotalPages());

        assertEquals(
            firstId,
            firstPage.getContent().getFirst().getId()
        );

        assertEquals(
            secondId,
            secondPage.getContent().getFirst().getId()
        );

        assertEquals(
            ApprovalStatus.PENDING,
            secondPage.getContent().getFirst().getStatus()
        );
    }
}
