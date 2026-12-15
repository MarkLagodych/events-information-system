package cz.vut.iis26.eventsis.domain.comment;

import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;

public interface CommentRepository {

    Optional<GetCommentModel> findById(Long id);

    Page<GetCommentModel> findAllByEventId(Long eventId, Pageable pageable);

    CreatedCommentModel save(CreateCommentRepositoryArgs args);

    PatchedCommentModel patch(PatchCommentRepositoryArgs args);

    void removeById(Long id);

    boolean existsByEventId(Long eventId);
}
