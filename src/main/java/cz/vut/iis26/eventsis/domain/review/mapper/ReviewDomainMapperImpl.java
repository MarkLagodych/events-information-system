package cz.vut.iis26.eventsis.domain.review.mapper;

import cz.vut.iis26.eventsis.domain.review.args.CreateReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewRepositoryArgs;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class ReviewDomainMapperImpl implements ReviewDomainMapper {

    @Override
    public CreateReviewRepositoryArgs toCreateRepositoryArgs(
        CreateReviewArgs args,
        UUID authorId
    ) {
        return new CreateReviewRepositoryArgs(
            args.getRating(),
            args.getEventId(),
            authorId
        );
    }

    @Override
    public PatchReviewRepositoryArgs toPatchRepositoryArgs(PatchReviewArgs args) {
        return new PatchReviewRepositoryArgs(
            args.getId(),
            args.getRating()
        );
    }
}
