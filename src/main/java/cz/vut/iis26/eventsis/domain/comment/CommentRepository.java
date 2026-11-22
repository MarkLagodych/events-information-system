package cz.vut.iis26.eventsis.domain.comment;

import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentRepositoryArgs;

import java.util.List;
import java.util.Optional;

public interface CommentRepository {

    Optional<GetCommentModel> findById(Long id);

    List<GetCommentModel> findAllByEventId(Long eventId);

    CreatedCommentModel save(CreateCommentRepositoryArgs args);

    PatchedCommentModel patch(PatchCommentRepositoryArgs args);

    void removeById(Long id);

    boolean existsByEventId(Long eventId);
}
