package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.*;
import cz.vut.iis26.eventsis.domain.comment.CommentRepository;
import cz.vut.iis26.eventsis.domain.event.args.*;
import cz.vut.iis26.eventsis.domain.event.mapper.EventDomainMapper;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.review.ReviewRepository;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class EventServiceTest {
    private EventRepository repository;
    private EventDomainMapper mapper;
    private CurrentUser user;
    private EventRegistrationRepository registrations;
    private CategoryRepository categories;
    private VenueRepository venues;
    private CommentRepository comments;
    private ReviewRepository reviews;
    private EventService service;

    @BeforeEach void init() {
        repository = mock(EventRepository.class);
        mapper = mock(EventDomainMapper.class);
        user = mock(CurrentUser.class);
        registrations = mock(EventRegistrationRepository.class);
        categories = mock(CategoryRepository.class);
        venues = mock(VenueRepository.class);
        comments = mock(CommentRepository.class);
        reviews = mock(ReviewRepository.class);
        when(user.getId()).thenReturn(OWNER);
        service = new EventService(repository, mapper, user, registrations,
            categories, venues, comments, reviews);
    }

    private CreateEventArgs create(Instant start, Instant end, boolean prepay, List<CreateEventFeeArgs> fees) {
        return new CreateEventArgs("Talk", "Desc", start, end, 5, prepay, fees, 3L, 4L);
    }

    private PatchEventArgs patch(String title, Integer capacity, Boolean removeCapacity, Boolean advance,
                                 ApprovalStatus status, String reason) {
        return new PatchEventArgs(1L, title, null, null, null, capacity, removeCapacity,
            advance, status, reason, null, null, null);
    }

    private void approvedReferences() {
        when(categories.findById(3L)).thenReturn(Optional.of(
            new CategoryModel(3L, "Education", ApprovalStatus.APPROVED, null, OWNER)));
        when(venues.findById(4L)).thenReturn(Optional.of(
            new VenueModel(4L, "Hall", "Address", null, ApprovalStatus.APPROVED, null, OWNER, null)));
    }

    @Test void anonymousListingUsesOnlyApprovedEvents() {
        service.getAllApproved(null);
        verify(repository).findAllApproved();
        verify(repository, never()).findAll();
    }

    @Test void categoryFilterIncludesAllDescendantsAndProtectsAgainstCycles() {
        when(categories.findAllApproved()).thenReturn(List.of(
            new CategoryModel(1L,"Root", ApprovalStatus.APPROVED, 3L, OWNER),
            new CategoryModel(2L,"Child", ApprovalStatus.APPROVED, 1L, OWNER),
            new CategoryModel(3L,"Grandchild", ApprovalStatus.APPROVED, 2L, OWNER),
            new CategoryModel(4L,"Unrelated", ApprovalStatus.APPROVED, null, OWNER)
        ));
        service.getAllApproved(1L);
        verify(repository).findAllApprovedByCategoryIds(Set.of(1L,2L,3L));
    }

    @Test void categoryFilterRejectsNonApprovedOrMissingCategory() {
        when(categories.findAllApproved()).thenReturn(List.of(
            new CategoryModel(2L, "Other", ApprovalStatus.APPROVED, null, OWNER)));
        assertThrows(ResourceNotFoundException.class, () -> service.getAllApproved(999L));
        verify(repository, never()).findAllApprovedByCategoryIds(anySet());
    }

    @Test void publicEventDetailsReturnNotFoundWhenNotApproved() {
        assertThrows(ResourceNotFoundException.class, () -> service.getApprovedById(9L));
    }

    @Test void eventCreationRejectsPastStart() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.createEventTicket(create(PAST, FUTURE, false, null)));
        verify(repository, never()).save(any());
    }

    @Test void eventCreationRejectsEqualStartAndEnd() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.createEventTicket(create(FUTURE, FUTURE, false, null)));
    }

    @Test void eventCreationRejectsEndBeforeStart() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.createEventTicket(create(FUTURE.plusSeconds(3600), FUTURE, false, null)));
    }

    @Test void eventCreationRejectsAdvancePaymentWithoutFees() {
        assertAll(
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.createEventTicket(create(FUTURE, FUTURE.plusSeconds(3600), true, null))),
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.createEventTicket(create(FUTURE, FUTURE.plusSeconds(3600), true, List.of())))
        );
    }

    @Test void eventCreationRejectsMissingCategory() {
        var args = new CreateEventArgs("Talk", null, FUTURE, FUTURE.plusSeconds(3600), 5, false, null, null, 4L);
        assertThrows(IllegalFieldValueException.class, () -> service.createEventTicket(args));
        verify(repository, never()).save(any());
    }

    @Test void eventCreationRejectsUnapprovedCategory() {
        when(categories.findById(3L)).thenReturn(Optional.of(
            new CategoryModel(3L, "Pending", ApprovalStatus.PENDING, null, OWNER)));
        assertThrows(ResourceConflictException.class,
            () -> service.createEventTicket(create(FUTURE, FUTURE.plusSeconds(3600), false, null)));
        verify(repository, never()).save(any());
    }

    @Test void eventCreationRejectsMissingVenue() {
        when(categories.findById(3L)).thenReturn(Optional.of(
            new CategoryModel(3L, "Approved", ApprovalStatus.APPROVED, null, OWNER)));
        assertThrows(ResourceNotFoundException.class,
            () -> service.createEventTicket(create(FUTURE, FUTURE.plusSeconds(3600), false, null)));
    }

    @Test void validEventCreationMapsOrganizer() {
        approvedReferences();
        var args = create(FUTURE, FUTURE.plusSeconds(3600), false, null);
        service.createEventTicket(args);
        verify(mapper).toCreateRepositoryArgs(args, OWNER);
    }

    @Test void ordinaryUserMayListOnlyOwnRequests() {
        service.getUserOrAll(new GetUserOrAllEventsArgs(true, ApprovalStatus.PENDING));
        verify(repository).findAllByProposedByIdAndStatus(OWNER, ApprovalStatus.PENDING);
        assertThrows(UnauthorizedException.class,
            () -> service.getUserOrAll(new GetUserOrAllEventsArgs(false, null)));
        verify(repository, never()).findAll();
    }

    @Test void moderatorMaySeeAllEventRequests() {
        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)).thenReturn(true);
        service.getUserOrAll(new GetUserOrAllEventsArgs(false, null));
        verify(repository).findAll();
    }

    @Test void userCannotSeeOtherOrganizersProposal() {
        when(repository.findById(1L)).thenReturn(Optional.of(new GetEventModel(
            1L,"Talk",null,FUTURE,FUTURE.plusSeconds(3600),10,false,
            ApprovalStatus.PENDING,null,List.of(),OTHER,3L,4L,null)));
        assertThrows(UnauthorizedException.class, () -> service.getEventTicket(1L));
    }

    @Test void approvalRequiresPending() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.REJECTED)));
        assertThrows(ResourceConflictException.class, () -> service.approveEvent(1L));
        verify(repository, never()).approve(any());
    }

    @Test void cannotApproveEventAfterStart() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.PENDING, PAST, PAST.plusSeconds(3600), 10, List.of(), false)));
        assertThrows(ResourceConflictException.class, () -> service.approveEvent(1L));
    }

    @Test void eventApprovalRequiresApprovedRelatedEntities() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.PENDING)));
        when(categories.findById(3L)).thenReturn(Optional.of(
            new CategoryModel(3L, "Pending", ApprovalStatus.PENDING, null, OWNER)));
        assertThrows(ResourceConflictException.class, () -> service.approveEvent(1L));
        verify(repository, never()).approve(any());
    }

    @Test void validApprovalUsesRowLockAndReviewer() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.PENDING)));
        approvedReferences();
        service.approveEvent(1L);
        verify(mapper, never()).toCreateRepositoryArgs(any(), any());
        verify(repository).approve(any(ApproveEventRepositoryArgs.class));
    }

    @Test void rejectionCannotHaveBlankReason() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.rejectEvent(new RejectEventArgs(1L, "  ")));
        verify(repository, never()).reject(any());
    }

    @Test void eventPatchCannotBypassApprovalProcess() {
        assertAll(
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.patchEvent(patch(null, null, null, null, ApprovalStatus.APPROVED, null))),
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.patchEvent(patch(null, null, null, null, null, "approved")))
        );
        verify(repository, never()).patch(any());
    }

    @Test void eventPatchRejectsForeignOrganizer() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(new GetEventModel(
            1L,"Talk",null,FUTURE,FUTURE.plusSeconds(3600),10,false,
            ApprovalStatus.APPROVED,null,List.of(),OTHER,3L,4L,null)));
        assertThrows(UnauthorizedException.class,
            () -> service.patchEvent(patch("new", null, null, null, null, null)));
        verify(repository, never()).patch(any());
    }

    @Test void eventPatchRejectsBlankTitle() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchEvent(patch("  ", null, null, null, null, null)));
    }

    @Test void eventPatchRejectsNonPositiveCapacity() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchEvent(patch(null, 0, null, null, null, null)));
    }

    @Test void eventPatchCannotSetAndRemoveCapacityTogether() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchEvent(patch(null, 20, true, null, null, null)));
    }

    @Test void eventPatchCannotRequirePrepaymentWithoutFees() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.patchEvent(patch(null, null, null, true, null, null)));
    }

    @Test void eventWithRegistrationsCannotBeChanged() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        when(registrations.countByEventId(1L)).thenReturn(1L);
        assertThrows(ResourceConflictException.class,
            () -> service.patchEvent(patch("Changed", null, null, null, null, null)));
        verify(repository, never()).patch(any());
    }

    @Test void eventWithCommentsCannotBeChanged() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        when(comments.existsByEventId(1L)).thenReturn(true);
        assertThrows(ResourceConflictException.class,
            () -> service.patchEvent(patch("Changed", null, null, null, null, null)));
    }

    @Test void eventWithReviewsCannotBeChanged() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        when(reviews.existsByEventId(1L)).thenReturn(true);
        assertThrows(ResourceConflictException.class,
            () -> service.patchEvent(patch("Changed", null, null, null, null, null)));
    }

    @Test void changingApprovedEventResetsApproval() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        service.patchEvent(patch("Changed", null, null, null, null, null));
        verify(mapper).toPatchRepositoryArgs(any(PatchEventArgs.class), eq(true));
    }

    @Test void noActualChangeKeepsApproval() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        service.patchEvent(patch("Event", null, null, null, null, null));
        verify(mapper).toPatchRepositoryArgs(any(PatchEventArgs.class), eq(false));
    }

    @Test void ordinaryUserCannotDeleteSomeoneElsesEvent() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(new GetEventModel(
            1L,"Talk",null,FUTURE,FUTURE.plusSeconds(3600),10,false,
            ApprovalStatus.APPROVED,null,List.of(),OTHER,3L,4L,null)));
        assertThrows(UnauthorizedException.class, () -> service.deleteEvent(1L));
        verify(repository, never()).removeById(anyLong());
    }

    @Test void cannotDeleteEventWithRegistrations() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        when(registrations.countByEventId(1L)).thenReturn(1L);
        assertThrows(ResourceConflictException.class, () -> service.deleteEvent(1L));
        verify(repository, never()).removeById(anyLong());
    }

    @Test void eventWithoutDependentDataCanBeDeleted() {
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.APPROVED)));
        service.deleteEvent(1L);
        verify(repository).removeById(1L);
    }
}
