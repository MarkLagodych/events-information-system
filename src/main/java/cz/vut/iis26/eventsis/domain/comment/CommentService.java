package cz.vut.iis26.eventsis.domain.comment;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository repository;
    private final CommentDomainMapper mapper;
    private final CurrentUser currentUser;

    public CommentService(
        CommentRepository repository,
        CommentDomainMapper mapper,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<GetCommentModel> getComments(Long eventId) {
        return repository.findAllByEventId(eventId);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedCommentModel createComment(CreateCommentArgs args) {
        return repository.save(mapper.toCreateRepositoryArgs(
            args, currentUser.getId()
        ));
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public PatchedCommentModel patchComment(PatchCommentArgs args) {
        GetCommentModel comment = repository
            .findById(args.getId())
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Comment with id: '" + args.getId() + "' was not found."
                )
            );
        if (!currentUser.getId().equals(comment.getAuthorId())) {
            throw new AccessDeniedException(
                "You can modify only your comments."
            );
        }

        return repository.patch(mapper.toPatchRepositoryArgs(args));
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void removeComment(Long id) {
        GetCommentModel comment = repository
            .findById(id)
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Comment with id: '" + id + "' was not found."
                )
            );

        boolean isAuthor =
            currentUser.getId().equals(comment.getAuthorId());

        if (!isAuthor && !currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new AuthorizationDeniedException(
                "Only author, moderator or admin can delete comment."
            );
        }

        repository.removeById(id);
    }
}
