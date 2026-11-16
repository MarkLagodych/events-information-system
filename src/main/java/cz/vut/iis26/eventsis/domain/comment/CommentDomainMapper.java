package cz.vut.iis26.eventsis.domain.comment;

import java.util.UUID;

public interface CommentDomainMapper {

    CreateCommentRepositoryArgs toCreateRepositoryArgs(
        CreateCommentArgs args, UUID authorId);

    PatchCommentRepositoryArgs toPatchRepositoryArgs(PatchCommentArgs args);
}
