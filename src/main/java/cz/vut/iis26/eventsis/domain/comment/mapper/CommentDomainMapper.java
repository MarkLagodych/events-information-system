package cz.vut.iis26.eventsis.domain.comment.mapper;

import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentRepositoryArgs;

import java.util.UUID;

public interface CommentDomainMapper {

    CreateCommentRepositoryArgs toCreateRepositoryArgs(
        CreateCommentArgs args, UUID authorId);

    PatchCommentRepositoryArgs toPatchRepositoryArgs(PatchCommentArgs args);
}
