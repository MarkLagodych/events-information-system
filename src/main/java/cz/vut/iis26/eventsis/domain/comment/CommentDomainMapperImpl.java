package cz.vut.iis26.eventsis.domain.comment;

import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class CommentDomainMapperImpl implements CommentDomainMapper {

    @Override
    public CreateCommentRepositoryArgs toCreateRepositoryArgs(
        CreateCommentArgs args,
        UUID authorId
    ) {
        return new CreateCommentRepositoryArgs(
            args.getBody(),
            args.getEventId(),
            authorId
        );
    }

    @Override
    public PatchCommentRepositoryArgs toPatchRepositoryArgs(
        PatchCommentArgs args
    ) {
        return new PatchCommentRepositoryArgs(
            args.getId(),
            args.getBody()
        );
    }
}
