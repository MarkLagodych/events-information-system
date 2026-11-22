package cz.vut.iis26.eventsis.domain.review.mapper;

import cz.vut.iis26.eventsis.domain.review.args.CreateReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewRepositoryArgs;

import java.util.UUID;

public interface ReviewDomainMapper {

    CreateReviewRepositoryArgs toCreateRepositoryArgs(
        CreateReviewArgs args, UUID authorId);

    PatchReviewRepositoryArgs toPatchRepositoryArgs(PatchReviewArgs args);
}
