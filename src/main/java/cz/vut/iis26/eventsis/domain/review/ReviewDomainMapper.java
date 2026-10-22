package cz.vut.iis26.eventsis.domain.review;

import java.util.UUID;

public interface ReviewDomainMapper {

    CreateReviewRepositoryArgs toCreateRepositoryArgs(
        CreateReviewArgs args, UUID authorId);

    PatchReviewRepositoryArgs toPatchRepositoryArgs(PatchReviewArgs args);
}
