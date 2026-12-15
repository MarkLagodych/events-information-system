package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.UUID;

public interface ReviewRepository {

    Optional<GetReviewModel> findById(Long id);

    Page<GetReviewModel> findByEventId(Long eventId, Pageable pageable);

    Optional<Double> findAverageRatingByEventId(Long eventId);

    CreatedReviewModel save(CreateReviewRepositoryArgs args);

    PatchedReviewModel patch(PatchReviewRepositoryArgs args);

    void removeById(Long id);

    boolean existsByEventId(Long eventId);

    boolean existsByAuthorIdAndEventId(UUID authorId, Long eventId);
}
