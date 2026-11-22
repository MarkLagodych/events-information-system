package cz.vut.iis26.eventsis.persistence.review;

import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.CreatedReviewModel;
import cz.vut.iis26.eventsis.domain.review.GetReviewModel;
import cz.vut.iis26.eventsis.domain.review.PatchedReviewModel;
import org.springframework.stereotype.Component;

@Component
public class PersistentReviewMapper {
    public GetReviewModel toDomain(ReviewEntity entity) {
        return new GetReviewModel(
                entity.getId(), entity.getRating(), entity.getEventId(), entity.getAuthorId());
    }

    public CreatedReviewModel toDomainCreated(ReviewEntity entity) {
        return new CreatedReviewModel(
                entity.getId(), entity.getRating(), entity.getEventId(), entity.getAuthorId());
    }

    public PatchedReviewModel toDomainPatched(ReviewEntity entity) {
        return new PatchedReviewModel(
                entity.getId(), entity.getRating(), entity.getEventId(), entity.getAuthorId());
    }

    public ReviewEntity toEntity(GetReviewModel model) {
        return new ReviewEntity(model.getRating(), model.getAuthorId(), model.getEventId());
    }

    public ReviewEntity toEntity(CreateReviewRepositoryArgs args) {
        return new ReviewEntity(args.getRating(), args.getAuthorId(), args.getEventId());
    }
}
