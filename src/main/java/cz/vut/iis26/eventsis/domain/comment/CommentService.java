package cz.vut.iis26.eventsis.domain.comment;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentArgs;
import cz.vut.iis26.eventsis.domain.comment.mapper.CommentDomainMapper;
import cz.vut.iis26.eventsis.domain.event.EventFeedbackEligibilityService;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository repository;
    private final CommentDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventFeedbackEligibilityService feedbackEligibility;

    public CommentService(
        CommentRepository repository,
        CommentDomainMapper mapper,
        CurrentUser currentUser,
        EventFeedbackEligibilityService feedbackEligibility
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.feedbackEligibility = feedbackEligibility;
    }

    @Transactional(readOnly = true)
    public Page<GetCommentModel> getComments(Long eventId, Pageable pageable) {
        feedbackEligibility.assertApprovedEventExists(eventId);

        return repository.findAllByEventId(eventId, pageable);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedCommentModel createComment(CreateCommentArgs args) {
        feedbackEligibility.assertCanPublish(args.getEventId());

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
                () -> new ResourceNotFoundException(
                    "Comment with id: '" + args.getId() + "' was not found."
                )
            );
        if (!currentUser.getId().equals(comment.getAuthorId())) {
            throw new UnauthorizedException(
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
                () -> new ResourceNotFoundException(
                    "Comment with id: '" + id + "' was not found."
                )
            );

        boolean isAuthor =
            currentUser.getId().equals(comment.getAuthorId());

        if (!isAuthor && !currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new UnauthorizedException(
                "Only author, moderator or admin can delete comment."
            );
        }

        repository.removeById(id);
    }
}
