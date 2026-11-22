package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewRepositoryArgs;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReviewRepository {

    Optional<GetReviewModel> findById(Long id);

    List<GetReviewModel> findByEventId(Long eventId);

    CreatedReviewModel save(CreateReviewRepositoryArgs args);

    PatchedReviewModel patch(PatchReviewRepositoryArgs args);

    void removeById(Long id);

    boolean existsByEventId(Long eventId);

    boolean existsByAuthorIdAndEventId(UUID authorId, Long eventId);
}
