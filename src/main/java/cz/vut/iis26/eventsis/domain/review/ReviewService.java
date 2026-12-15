package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventFeedbackEligibilityService;
import cz.vut.iis26.eventsis.domain.review.args.CreateReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewArgs;
import cz.vut.iis26.eventsis.domain.review.mapper.ReviewDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {

    private final ReviewRepository repository;
    private final ReviewDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventFeedbackEligibilityService feedbackEligibility;

    public ReviewService(
        ReviewRepository repository,
        ReviewDomainMapper mapper,
        CurrentUser currentUser,
        EventFeedbackEligibilityService feedbackEligibility
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.feedbackEligibility = feedbackEligibility;
    }

    @Transactional(readOnly = true)
    public Page<GetReviewModel> getAllReviews(Long eventId, Pageable pageable) {
        feedbackEligibility.assertApprovedEventExists(eventId);

        return repository.findByEventId(eventId, pageable);
    }

    @Transactional(readOnly = true)
    public Double getAverageRating(Long eventId) {
        feedbackEligibility.assertApprovedEventExists(eventId);
        return repository.findAverageRatingByEventId(eventId).orElse(null);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedReviewModel createReview(CreateReviewArgs args) {
        feedbackEligibility.assertCanPublish(args.getEventId());

        if (repository.existsByAuthorIdAndEventId(currentUser.getId(), args.getEventId())) {
            throw new ResourceConflictException(
                "You have already reviewed this event."
            );
        }

        return repository.save(mapper.toCreateRepositoryArgs(
            args, currentUser.getId()
        ));
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public PatchedReviewModel patchReview(PatchReviewArgs args) {
        GetReviewModel review = repository
            .findById(args.getId())
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Review with id: '" + args.getId() + "' was not found."
                )
            );
        if (!currentUser.getId().equals(review.getAuthorId())) {
            throw new UnauthorizedException(
                "You can update only your review(s)."
            );
        }

        return repository.patch(mapper.toPatchRepositoryArgs(args));
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void deleteReview(Long id) {
        GetReviewModel review = repository
            .findById(id)
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Review with id: '" + id + "' was not found."
                )
            );
        if (!currentUser.getId().equals(review.getAuthorId())) {
            throw new UnauthorizedException(
                "You can update only your review(s)."
            );
        }

        repository.removeById(id);
    }
}
