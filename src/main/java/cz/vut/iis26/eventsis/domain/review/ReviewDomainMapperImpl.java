package cz.vut.iis26.eventsis.domain.review;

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
