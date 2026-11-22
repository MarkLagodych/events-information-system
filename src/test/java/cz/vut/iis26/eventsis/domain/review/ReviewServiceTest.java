package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventFeedbackEligibilityService;
import cz.vut.iis26.eventsis.domain.review.args.*;
import cz.vut.iis26.eventsis.domain.review.mapper.ReviewDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OTHER;
import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ReviewServiceTest {
    private ReviewRepository repository;
    private ReviewDomainMapper mapper;
    private EventFeedbackEligibilityService eligibility;
    private ReviewService service;

    @BeforeEach void init() {
        repository = mock(ReviewRepository.class);
        mapper = mock(ReviewDomainMapper.class);
        CurrentUser user = mock(CurrentUser.class);
        eligibility = mock(EventFeedbackEligibilityService.class);
        when(user.getId()).thenReturn(OWNER);
        service = new ReviewService(repository, mapper, user, eligibility);
    }

    @Test void listingChecksPublicEventVisibility() {
        service.getAllReviews(1L);
        verify(eligibility).assertApprovedEventExists(1L);
        verify(repository).findByEventId(1L);
    }

    @Test void duplicateReviewIsRejected() {
        when(repository.existsByAuthorIdAndEventId(OWNER, 1L)).thenReturn(true);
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
        when(repository.findById(7L)).thenReturn(Optional.of(new GetReviewModel(7L, 4, 1L, OTHER)));
        assertThrows(UnauthorizedException.class,
            () -> service.patchReview(new PatchReviewArgs(7L, 3)));
        verify(repository, never()).patch(any());
    }

    @Test void reviewOwnerCanUpdate() {
        when(repository.findById(7L)).thenReturn(Optional.of(new GetReviewModel(7L, 4, 1L, OWNER)));
        service.patchReview(new PatchReviewArgs(7L, 3));
        verify(mapper).toPatchRepositoryArgs(any(PatchReviewArgs.class));
    }

    @Test void reviewCannotBeDeletedByStrangerEvenModerator() {
        when(repository.findById(7L)).thenReturn(Optional.of(new GetReviewModel(7L, 4, 1L, OTHER)));
        assertThrows(UnauthorizedException.class, () -> service.deleteReview(7L));
        verify(repository, never()).removeById(anyLong());
    }

    @Test void reviewOwnerMayDelete() {
        when(repository.findById(7L)).thenReturn(Optional.of(new GetReviewModel(7L, 4, 1L, OWNER)));
        service.deleteReview(7L);
        verify(repository).removeById(7L);
    }
}
