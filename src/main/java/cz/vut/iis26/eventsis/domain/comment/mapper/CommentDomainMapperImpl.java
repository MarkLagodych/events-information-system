package cz.vut.iis26.eventsis.domain.comment.mapper;

import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentRepositoryArgs;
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
