package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventFeedbackEligibilityService;
import cz.vut.iis26.eventsis.domain.review.args.*;
import cz.vut.iis26.eventsis.domain.review.mapper.ReviewDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OTHER;
import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ReviewServiceTest {
    private static final Pageable PAGEABLE =
        PageRequest.of(1, 10, Sort.by("rating", "id"));

    private ReviewRepository repository;
    private ReviewDomainMapper mapper;
    private CurrentUser user;
    private EventFeedbackEligibilityService eligibility;
    private ReviewService service;

    @BeforeEach void init() {
        repository = mock(ReviewRepository.class);
        mapper = mock(ReviewDomainMapper.class);
        user = mock(CurrentUser.class);
        eligibility = mock(EventFeedbackEligibilityService.class);
        when(user.getId()).thenReturn(OWNER);
        service = new ReviewService(repository, mapper, user, eligibility);
    }

    @Test void listingChecksPublicEventVisibility() {
        Page<GetReviewModel> expected = new PageImpl<>(
            List.of(new GetReviewModel(7L, 4, 1L, OWNER)),
            PAGEABLE,
            11
        );

        when(repository.findByEventId(1L, PAGEABLE))
            .thenReturn(expected);

        assertSame(expected, service.getAllReviews(1L, PAGEABLE));

        var ordered = inOrder(eligibility, repository);
        ordered.verify(eligibility).assertApprovedEventExists(1L);
        ordered.verify(repository).findByEventId(1L, PAGEABLE);
    }

    @Test void listingUnapprovedEventDoesNotAccessReviews() {
        doThrow(new ResourceNotFoundException("Event not found"))
            .when(eligibility).assertApprovedEventExists(1L);

        assertThrows(ResourceNotFoundException.class,
            () -> service.getAllReviews(1L, PAGEABLE));

        verifyNoInteractions(repository);
    }

    @Test void duplicateReviewIsRejected() {
        when(repository.existsByAuthorIdAndEventId(OWNER, 1L))
            .thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.createReview(new CreateReviewArgs(5, 1L)));

        verify(repository, never()).save(any());
    }

    @Test void creatingReviewRequiresCompletedEvent() {
        doThrow(new ResourceConflictException("Not finished"))
            .when(eligibility).assertCanPublish(1L);

        assertThrows(ResourceConflictException.class,
            () -> service.createReview(new CreateReviewArgs(5, 1L)));

        verify(repository, never()).save(any());
    }

    @Test void oneReviewPerUserAndEventCanBeSaved() {
        var args = new CreateReviewArgs(4, 1L);
        service.createReview(args);
        verify(eligibility).assertCanPublish(1L);
        verify(mapper).toCreateRepositoryArgs(args, OWNER);
    }

    @Test void reviewUpdateMustExist() {
        assertThrows(ResourceNotFoundException.class,
            () -> service.patchReview(new PatchReviewArgs(7L, 3)));
    }

    @Test void reviewUpdateRequiresOwnership() {
        when(repository.findById(7L)).thenReturn(
            Optional.of(new GetReviewModel(7L, 4, 1L, OTHER))
        );

        assertThrows(UnauthorizedException.class,
            () -> service.patchReview(new PatchReviewArgs(7L, 3)));

        verify(repository, never()).patch(any());
    }

    @Test void reviewOwnerCanUpdate() {
        when(repository.findById(7L)).thenReturn(
            Optional.of(new GetReviewModel(7L, 4, 1L, OWNER))
        );

        service.patchReview(new PatchReviewArgs(7L, 3));

        verify(mapper).toPatchRepositoryArgs(any(PatchReviewArgs.class));
    }

    @Test void reviewCannotBeDeletedByStrangerEvenModerator() {
        when(repository.findById(7L)).thenReturn(
            Optional.of(new GetReviewModel(7L, 4, 1L, OTHER))
        );

        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN))
            .thenReturn(true);

        assertThrows(UnauthorizedException.class,
            () -> service.deleteReview(7L));

        verify(repository, never()).removeById(anyLong());
    }

    @Test void reviewOwnerMayDelete() {
        when(repository.findById(7L)).thenReturn(
            Optional.of(new GetReviewModel(7L, 4, 1L, OWNER))
        );

        service.deleteReview(7L);

        verify(repository).removeById(7L);
    }
    @Test void averageRatingIsRetrievedFromRepository() {
        when(repository.findAverageRatingByEventId(1L)).thenReturn(Optional.of(4.25));
        assertEquals(4.25, service.getAverageRating(1L), 0.0001);
        verify(eligibility).assertApprovedEventExists(1L);
        verify(repository).findAverageRatingByEventId(1L);
        verify(repository, never()).findByEventId(anyLong(), any());
    }

    @Test void eventWithoutReviewsHasNoAverageRating() {
        when(repository.findAverageRatingByEventId(1L)).thenReturn(Optional.empty());
        assertNull(service.getAverageRating(1L));
    }

    @Test void unavailableEventCannotExposeAverageRating() {
        doThrow(new ResourceNotFoundException("Event not found"))
            .when(eligibility).assertApprovedEventExists(1L);
        assertThrows(ResourceNotFoundException.class, () -> service.getAverageRating(1L));
        verifyNoInteractions(repository);
    }
}
