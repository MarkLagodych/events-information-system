package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.user.args.*;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class UserServiceTest {
    private UserRepository repository;
    private UserDomainMapper mapper;
    private PasswordEncoder encoder;
    private UserService service;

    @BeforeEach void init() {
        repository = mock(UserRepository.class);
        CurrentUser user = mock(CurrentUser.class);
        mapper = mock(UserDomainMapper.class);
        encoder = mock(PasswordEncoder.class);
        when(user.getId()).thenReturn(OWNER);
        service = new UserService(repository, user, mapper, encoder);
    }

    @Test void meReturnsOnlyAuthenticatedUsersProfile() {
        when(repository.findById(OWNER))
            .thenReturn(Optional.of(user(OWNER, UserRole.USER, true)));

        assertEquals(OWNER, service.getMe().getId());
        verify(repository).findById(OWNER);
    }

    @Test void missingProfileYieldsNotFound() {
        assertThrows(ResourceNotFoundException.class, service::getMe);
    }

    @Test void adminListingDelegatesToRepository() {
        Pageable pageable = PageRequest.of(1, 10, Sort.by("login", "id"));
        Page<UserModel> expected = Page.empty(pageable);

        when(repository.findAll(pageable)).thenReturn(expected);

        assertSame(expected, service.getAll(pageable));
        verify(repository).findAll(pageable);
    }

    @Test void selfUpdateUsesAuthenticatedUsersIdAndHashesPassword() {
        var existing = user(OWNER, UserRole.USER, true);

        when(repository.findById(OWNER)).thenReturn(Optional.of(existing));
        when(encoder.encode("newPassword123")).thenReturn("NEW_HASH");

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OWNER, null, "updated", "NEW_HASH"
        );

        when(mapper.toUpdateProfileRepositoryArgs(any(), eq("NEW_HASH")))
            .thenReturn(repositoryArgs);

        when(repository.updateProfile(repositoryArgs)).thenReturn(existing);

        assertSame(existing, service.updateMe(null, "updated", "newPassword123"));

        verify(mapper).toUpdateProfileRepositoryArgs(argThat(a ->
            OWNER.equals(a.getId()) && "updated".equals(a.getLogin())
                && "newPassword123".equals(a.getPassword())
        ), eq("NEW_HASH"));

        verify(repository).updateProfile(repositoryArgs);
        verify(repository, never()).findById(OTHER);
    }

    @Test void selfUpdateRejectsEmptyPatch() {
        when(repository.findById(OWNER))
            .thenReturn(Optional.of(user(OWNER, UserRole.USER, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.updateMe(null, null, null));

        verify(repository, never()).updateProfile(any());
        verifyNoInteractions(encoder, mapper);
    }

    @Test void creatingUserChecksEmailUniqueness() {
        when(repository.existsByEmail("a@example.test")).thenReturn(true);

        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs(
                "a@example.test", "login", "password123", UserRole.USER
            )));

        verify(repository, never()).save(any());
    }

    @Test void creatingUserChecksLoginUniqueness() {
        when(repository.existsByLogin("login")).thenReturn(true);

        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs(
                "a@example.test", "login", "password123", UserRole.MODERATOR
            )));

        verify(repository, never()).save(any());
    }

    @Test void cannotCreateSecondAdmin() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs(
                "a@example.test", "admin2", "password123", UserRole.ADMIN
            )));

        verify(repository, never()).save(any());
    }

    @Test void newUserPasswordIsHashed() {
        var args = new CreateUserArgs(
            "a@example.test", "login", "password123", UserRole.USER
        );

        when(encoder.encode("password123")).thenReturn("HASH");

        service.create(args);

        verify(encoder).encode("password123");
        verify(mapper).fromCreateArgs(args, "HASH");
    }

    @Test void cannotDisableAdminAccount() {
        when(repository.findById(ADMIN))
            .thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.setActive(ADMIN, false));

        verify(repository, never()).setActive(any(), anyBoolean());
    }

    @Test void cannotEnableAdminAccountThroughActiveEndpoint() {
        when(repository.findById(ADMIN))
            .thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, false)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.setActive(ADMIN, true));
    }

    @Test void normalUserCanBeDeactivated() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        service.setActive(OTHER, false);

        verify(repository).setActive(OTHER, false);
    }

    @Test void updateProfileNeedsAtLeastOneField() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.updateProfile(
                new UpdateUserProfileArgs(OTHER, null, null, null)
            ));

        verify(repository, never()).updateProfile(any());
        verifyNoInteractions(encoder, mapper);
    }

    @Test void updateProfileRejectsBlankEmailAndLogin() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        assertAll(
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.updateProfile(
                    new UpdateUserProfileArgs(OTHER, " ", null, null)
                )),
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.updateProfile(
                    new UpdateUserProfileArgs(OTHER, null, " ", null)
                ))
        );

        verify(repository, never()).updateProfile(any());
    }

    @Test void updateProfileRejectsDuplicateEmail() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        when(repository.existsByEmail("taken@example.test"))
            .thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(
                OTHER, "taken@example.test", null, null
            )));

        verify(repository, never()).updateProfile(any());
    }

    @Test void updateProfileRejectsDuplicateLogin() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        when(repository.existsByLogin("taken")).thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(
                new UpdateUserProfileArgs(OTHER, null, "taken", null)
            ));

        verify(repository, never()).updateProfile(any());
    }

    @Test void keepingExistingEmailDoesNotTriggerUniquenessCheck() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        var args = new UpdateUserProfileArgs(
            OTHER, "user@example.test", null, null
        );

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OTHER, "user@example.test", null, null
        );

        when(mapper.toUpdateProfileRepositoryArgs(args, null))
            .thenReturn(repositoryArgs);

        service.updateProfile(args);

        verify(repository, never()).existsByEmail(anyString());
        verify(repository).updateProfile(repositoryArgs);
        verifyNoInteractions(encoder);
    }

    @Test void keepingExistingLoginDoesNotTriggerUniquenessCheck() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        var args = new UpdateUserProfileArgs(
            OTHER, null, "testuser", null
        );

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OTHER, null, "testuser", null
        );

        when(mapper.toUpdateProfileRepositoryArgs(args, null))
            .thenReturn(repositoryArgs);

        service.updateProfile(args);

        verify(repository, never()).existsByLogin(anyString());
        verify(repository).updateProfile(repositoryArgs);
        verifyNoInteractions(encoder);
    }

    @Test void missingUserCannotHaveProfileUpdated() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(
                OTHER, null, null, "newPassword123"
            )));

        verify(repository, never()).updateProfile(any());
        verifyNoInteractions(encoder, mapper);
    }

    @Test void passwordOnlyUpdateIsAllowedAndPasswordIsHashed() {
        var existing = user(OTHER, UserRole.USER, true);

        when(repository.findById(OTHER))
            .thenReturn(Optional.of(existing));

        var args = new UpdateUserProfileArgs(
            OTHER, null, null, "newPassword123"
        );

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OTHER, null, null, "NEW_HASH"
        );

        when(encoder.encode("newPassword123"))
            .thenReturn("NEW_HASH");

        when(mapper.toUpdateProfileRepositoryArgs(args, "NEW_HASH"))
            .thenReturn(repositoryArgs);

        when(repository.updateProfile(repositoryArgs))
            .thenReturn(existing);

        assertSame(existing, service.updateProfile(args));

        var ordered = inOrder(encoder, mapper, repository);

        ordered.verify(encoder).encode("newPassword123");
        ordered.verify(mapper)
            .toUpdateProfileRepositoryArgs(args, "NEW_HASH");
        ordered.verify(repository).updateProfile(repositoryArgs);

        verify(repository, never()).existsByEmail(anyString());
        verify(repository, never()).existsByLogin(anyString());
    }

    @Test void updatingEmailAndLoginWithoutPasswordDoesNotHashAnything() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        var args = new UpdateUserProfileArgs(
            OTHER, "updated@example.test", "updated", null
        );

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OTHER, "updated@example.test", "updated", null
        );

        when(mapper.toUpdateProfileRepositoryArgs(args, null))
            .thenReturn(repositoryArgs);

        service.updateProfile(args);

        verifyNoInteractions(encoder);

        verify(repository).existsByEmail("updated@example.test");
        verify(repository).existsByLogin("updated");
        verify(mapper).toUpdateProfileRepositoryArgs(args, null);
        verify(repository).updateProfile(repositoryArgs);
    }

    @Test void emailLoginAndPasswordCanBeUpdatedTogether() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        var args = new UpdateUserProfileArgs(
            OTHER, "updated@example.test", "updated", "newPassword123"
        );

        var repositoryArgs = new UpdateUserProfileRepositoryArgs(
            OTHER, "updated@example.test", "updated", "NEW_HASH"
        );

        var updated = new UserModel(
            OTHER, "updated", "updated@example.test",
            UserRole.USER, true
        );

        when(encoder.encode("newPassword123"))
            .thenReturn("NEW_HASH");

        when(mapper.toUpdateProfileRepositoryArgs(args, "NEW_HASH"))
            .thenReturn(repositoryArgs);

        when(repository.updateProfile(repositoryArgs))
            .thenReturn(updated);

        assertSame(updated, service.updateProfile(args));

        verify(repository).existsByEmail("updated@example.test");
        verify(repository).existsByLogin("updated");
        verify(encoder).encode("newPassword123");
        verify(repository).updateProfile(repositoryArgs);
    }

    @Test void invalidPasswordsAreRejectedBeforeHashing() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        List<String> invalidPasswords = List.of(
            "",
            " ",
            "        ",
            "1234567",
            "a".repeat(73),
            "é".repeat(37)
        );

        for (String password : invalidPasswords) {
            assertThrows(IllegalFieldValueException.class,
                () -> service.updateProfile(
                    new UpdateUserProfileArgs(OTHER, null, null, password)
                ));
        }

        verifyNoInteractions(encoder, mapper);
        verify(repository, never()).updateProfile(any());
    }

    @Test void passwordLengthBoundariesAreAccepted() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        List<String> validPasswords = List.of(
            "12345678",
            "a".repeat(72),
            "é".repeat(36)
        );

        for (String password : validPasswords) {
            var args = new UpdateUserProfileArgs(
                OTHER, null, null, password
            );

            var repositoryArgs = new UpdateUserProfileRepositoryArgs(
                OTHER, null, null, "HASH"
            );

            when(encoder.encode(password)).thenReturn("HASH");

            when(mapper.toUpdateProfileRepositoryArgs(args, "HASH"))
                .thenReturn(repositoryArgs);

            assertDoesNotThrow(() -> service.updateProfile(args));

            verify(encoder).encode(password);
            verify(repository).updateProfile(repositoryArgs);
        }
    }

    @Test void invalidPasswordPreventsOtherProfileChanges() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(
                OTHER, "updated@example.test", "updated", "short"
            )));

        verifyNoInteractions(encoder, mapper);
        verify(repository, never()).updateProfile(any());
    }

    @Test void duplicateEmailPreventsPasswordChange() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        when(repository.existsByEmail("taken@example.test"))
            .thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(
                OTHER, "taken@example.test", null, "newPassword123"
            )));

        verifyNoInteractions(encoder, mapper);
        verify(repository, never()).updateProfile(any());
    }

    @Test void duplicateLoginPreventsPasswordChange() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        when(repository.existsByLogin("taken"))
            .thenReturn(true);

        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(
                OTHER, null, "taken", "newPassword123"
            )));

        verifyNoInteractions(encoder, mapper);
        verify(repository, never()).updateProfile(any());
    }

    @Test void adminRoleCannotBeChanged() {
        when(repository.findById(ADMIN))
            .thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.updateRole(
                new ChangeUserRoleArgs(ADMIN, UserRole.USER)
            ));

        verify(repository, never()).patchRoleByAdmin(any());
    }

    @Test void cannotPromoteAnyUserToAdmin() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        assertThrows(IllegalFieldValueException.class,
            () -> service.updateRole(
                new ChangeUserRoleArgs(OTHER, UserRole.ADMIN)
            ));

        verify(repository, never()).patchRoleByAdmin(any());
    }

    @Test void adminMayPromoteUserToModerator() {
        when(repository.findById(OTHER))
            .thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));

        service.updateRole(
            new ChangeUserRoleArgs(OTHER, UserRole.MODERATOR)
        );

        verify(repository).patchRoleByAdmin(argThat(arg ->
            arg.getId().equals(OTHER)
                && arg.getRole() == UserRole.MODERATOR
        ));
    }
}
