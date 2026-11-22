package cz.vut.iis26.eventsis.domain.user;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.user.args.*;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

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
        when(repository.findById(OWNER)).thenReturn(Optional.of(user(OWNER, UserRole.USER, true)));
        assertEquals(OWNER, service.getMe().getId());
        verify(repository).findById(OWNER);
    }

    @Test void missingProfileYieldsNotFound() {
        assertThrows(ResourceNotFoundException.class, service::getMe);
    }

    @Test void adminListingDelegatesToRepository() {
        service.getAll();
        verify(repository).findAll();
    }

    @Test void creatingUserChecksEmailUniqueness() {
        when(repository.existsByEmail("a@example.test")).thenReturn(true);
        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs("a@example.test", "login", "password123", UserRole.USER)));
        verify(repository, never()).save(any());
    }

    @Test void creatingUserChecksLoginUniqueness() {
        when(repository.existsByLogin("login")).thenReturn(true);
        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs("a@example.test", "login", "password123", UserRole.MODERATOR)));
        verify(repository, never()).save(any());
    }

    @Test void cannotCreateSecondAdmin() {
        assertThrows(IllegalFieldValueException.class,
            () -> service.create(new CreateUserArgs("a@example.test", "admin2", "password123", UserRole.ADMIN)));
        verify(repository, never()).save(any());
    }

    @Test void newUserPasswordIsHashed() {
        var args = new CreateUserArgs("a@example.test", "login", "password123", UserRole.USER);
        when(encoder.encode("password123")).thenReturn("HASH");
        service.create(args);
        verify(encoder).encode("password123");
        verify(mapper).fromCreateArgs(args, "HASH");
    }

    @Test void cannotDisableAdminAccount() {
        when(repository.findById(ADMIN)).thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, true)));
        assertThrows(IllegalFieldValueException.class, () -> service.setActive(ADMIN, false));
        verify(repository, never()).setActive(any(), anyBoolean());
    }

    @Test void cannotEnableAdminAccountThroughActiveEndpoint() {
        when(repository.findById(ADMIN)).thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, false)));
        assertThrows(IllegalFieldValueException.class, () -> service.setActive(ADMIN, true));
    }

    @Test void normalUserCanBeDeactivated() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        service.setActive(OTHER, false);
        verify(repository).setActive(OTHER, false);
    }

    @Test void updateProfileNeedsAtLeastOneField() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(OTHER, null, null)));
        verify(repository, never()).updateProfile(any());
    }

    @Test void updateProfileRejectsBlankEmailAndLogin() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        assertAll(
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.updateProfile(new UpdateUserProfileArgs(OTHER, " ", null))),
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.updateProfile(new UpdateUserProfileArgs(OTHER, null, " ")))
        );
    }

    @Test void updateProfileRejectsDuplicateEmail() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        when(repository.existsByEmail("taken@example.test")).thenReturn(true);
        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(OTHER, "taken@example.test", null)));
        verify(repository, never()).updateProfile(any());
    }

    @Test void updateProfileRejectsDuplicateLogin() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        when(repository.existsByLogin("taken")).thenReturn(true);
        assertThrows(ResourceConflictException.class,
            () -> service.updateProfile(new UpdateUserProfileArgs(OTHER, null, "taken")));
    }

    @Test void keepingExistingEmailDoesNotTriggerUniquenessCheck() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        when(mapper.toUpdateProfileRepositoryArgs(any(UpdateUserProfileArgs.class)))
            .thenAnswer(inv -> {
                UpdateUserProfileArgs a = inv.getArgument(0);
                return new UpdateUserProfileRepositoryArgs(a.getId(), a.getEmail(), a.getLogin());
            });
        service.updateProfile(new UpdateUserProfileArgs(OTHER, "user@example.test", null));
        verify(repository, never()).existsByEmail(anyString());
        verify(repository).updateProfile(any());
    }

    @Test void adminRoleCannotBeChanged() {
        when(repository.findById(ADMIN)).thenReturn(Optional.of(user(ADMIN, UserRole.ADMIN, true)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateRole(new ChangeUserRoleArgs(ADMIN, UserRole.USER)));
        verify(repository, never()).patchRoleByAdmin(any());
    }

    @Test void cannotPromoteAnyUserToAdmin() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        assertThrows(IllegalFieldValueException.class,
            () -> service.updateRole(new ChangeUserRoleArgs(OTHER, UserRole.ADMIN)));
        verify(repository, never()).patchRoleByAdmin(any());
    }

    @Test void adminMayPromoteUserToModerator() {
        when(repository.findById(OTHER)).thenReturn(Optional.of(user(OTHER, UserRole.USER, true)));
        service.updateRole(new ChangeUserRoleArgs(OTHER, UserRole.MODERATOR));
        verify(repository).patchRoleByAdmin(argThat(arg -> arg.getId().equals(OTHER)
            && arg.getRole() == UserRole.MODERATOR));
    }
}
