package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository repository;
    private final ReviewDomainMapper mapper;
    private final CurrentUser currentUser;

    public ReviewService(
        ReviewRepository repository,
        ReviewDomainMapper mapper,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<GetReviewModel> getAllReviews(Long eventId) {
        return repository.findByEventId(eventId);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedReviewModel createReview(CreateReviewArgs args) {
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
