package cz.vut.iis26.eventsis.domain.review;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository {

    Optional<GetReviewModel> findById(Long id);

    List<GetReviewModel> findByEventId(Long eventId);

    CreatedReviewModel save(CreateReviewRepositoryArgs args);

    PatchedReviewModel patch(PatchReviewRepositoryArgs args);

    void removeById(Long id);
}
