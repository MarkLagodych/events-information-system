package cz.vut.iis26.eventsis.persistence.comment;

import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.CreatedCommentModel;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.comment.PatchedCommentModel;
import java.time.Instant;
import org.springframework.stereotype.Component;

@Component
public class PersistentCommentMapper {
    public GetCommentModel toDomain(CommentEntity entity) {
        return new GetCommentModel(
                entity.getId(),
                entity.getBody(),
                entity.getCreatedAt(),
                entity.getEventId(),
                entity.getAuthorId());
    }

    public CreatedCommentModel toDomainCreated(CommentEntity entity) {
        return new CreatedCommentModel(
                entity.getId(),
                entity.getBody(),
                entity.getCreatedAt(),
                entity.getEventId(),
                entity.getAuthorId());
    }

    public PatchedCommentModel toDomainPatched(CommentEntity entity) {
        return new PatchedCommentModel(
                entity.getId(),
                entity.getBody(),
                entity.getCreatedAt(),
                entity.getEventId(),
                entity.getAuthorId());
    }

    public CommentEntity toEntity(GetCommentModel model) {
        return new CommentEntity(
                model.getBody(), model.getCreatedAt(), model.getAuthorId(), model.getEventId());
    }

    public CommentEntity toEntity(CreateCommentRepositoryArgs args, Instant createdAt) {
        return new CommentEntity(args.getBody(), createdAt, args.getAuthorId(), args.getEventId());
    }
}
