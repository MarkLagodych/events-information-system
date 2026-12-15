package cz.vut.iis26.eventsis.domain.comment;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.comment.args.*;
import cz.vut.iis26.eventsis.domain.comment.mapper.CommentDomainMapper;
import cz.vut.iis26.eventsis.domain.event.EventFeedbackEligibilityService;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OTHER;
import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CommentServiceTest {
    private static final Pageable PAGEABLE =
        PageRequest.of(1, 10, Sort.by("createdAt", "id"));

    private CommentRepository repository;
    private CommentDomainMapper mapper;
    private CurrentUser user;
    private EventFeedbackEligibilityService eligibility;
    private CommentService service;

    private GetCommentModel comment(java.util.UUID author) {
        return new GetCommentModel(7L, "Comment", Instant.now(), 1L, author);
    }

    @BeforeEach void init() {
        repository = mock(CommentRepository.class);
        mapper = mock(CommentDomainMapper.class);
        user = mock(CurrentUser.class);
        eligibility = mock(EventFeedbackEligibilityService.class);
        when(user.getId()).thenReturn(OWNER);
        service = new CommentService(repository, mapper, user, eligibility);
    }

    @Test void listingChecksEventIsApproved() {
        Page<GetCommentModel> expected = new PageImpl<>(
            List.of(comment(OWNER)), PAGEABLE, 11
        );

        when(repository.findAllByEventId(1L, PAGEABLE))
            .thenReturn(expected);

        assertSame(expected, service.getComments(1L, PAGEABLE));

        var ordered = inOrder(eligibility, repository);
        ordered.verify(eligibility).assertApprovedEventExists(1L);
        ordered.verify(repository).findAllByEventId(1L, PAGEABLE);
    }

    @Test void listingUnapprovedEventDoesNotAccessComments() {
        doThrow(new ResourceNotFoundException("Event not found"))
            .when(eligibility).assertApprovedEventExists(1L);

        assertThrows(ResourceNotFoundException.class,
            () -> service.getComments(1L, PAGEABLE));

        verifyNoInteractions(repository);
    }

    @Test void postingChecksThatEventEnded() {
        var args = new CreateCommentArgs("Message", 1L);
        service.createComment(args);
        var ordered = inOrder(eligibility, mapper);
        ordered.verify(eligibility).assertCanPublish(1L);
        ordered.verify(mapper).toCreateRepositoryArgs(args, OWNER);
    }

    @Test void failedEligibilityDoesNotSaveComment() {
        doThrow(new ResourceConflictException("Not finished"))
            .when(eligibility).assertCanPublish(1L);

        assertThrows(ResourceConflictException.class,
            () -> service.createComment(new CreateCommentArgs("Message", 1L)));

        verify(repository, never()).save(any());
    }

    @Test void cannotEditMissingComment() {
        assertThrows(ResourceNotFoundException.class,
            () -> service.patchComment(new PatchCommentArgs(7L, "New")));
    }

    @Test void cannotEditAnotherPersonsComment() {
        when(repository.findById(7L))
            .thenReturn(Optional.of(comment(OTHER)));

        assertThrows(UnauthorizedException.class,
            () -> service.patchComment(new PatchCommentArgs(7L, "New")));

        verify(repository, never()).patch(any());
    }

    @Test void ownerCanEditComment() {
        when(repository.findById(7L))
            .thenReturn(Optional.of(comment(OWNER)));

        service.patchComment(new PatchCommentArgs(7L, "New"));

        verify(mapper).toPatchRepositoryArgs(any(PatchCommentArgs.class));
    }

    @Test void strangerCannotDeleteComment() {
        when(repository.findById(7L))
            .thenReturn(Optional.of(comment(OTHER)));

        assertThrows(UnauthorizedException.class,
            () -> service.removeComment(7L));

        verify(repository, never()).removeById(anyLong());
    }

    @Test void moderatorCanDeleteForeignComment() {
        when(repository.findById(7L))
            .thenReturn(Optional.of(comment(OTHER)));

        when(user.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN))
            .thenReturn(true);

        service.removeComment(7L);

        verify(repository).removeById(7L);
    }

    @Test void ownerCanDeleteComment() {
        when(repository.findById(7L))
            .thenReturn(Optional.of(comment(OWNER)));

        service.removeComment(7L);

        verify(repository).removeById(7L);
    }
}
