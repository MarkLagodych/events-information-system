package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.auth.*;
import cz.vut.iis26.eventsis.domain.auth.args.*;
import cz.vut.iis26.eventsis.domain.auth.mapper.AuthDomainMapperImpl;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.*;
import cz.vut.iis26.eventsis.domain.user.*;
import cz.vut.iis26.eventsis.domain.user.args.*;
import cz.vut.iis26.eventsis.domain.user.mapper.UserDomainMapperImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Cross-service account workflows with a shared in-memory backing for two repository PORTS. */
class AccountLifecycleScenarioTest {
    private final Map<UUID, AuthenticatedUserModel> users = new LinkedHashMap<>();
    private AuthService authService;
    private UserService userService;
    private TokenGenerator tokenGenerator;
    private UUID nextUserId;

    @BeforeEach void setUp() {
        users.clear();
        users.put(ADMIN, new AuthenticatedUserModel(ADMIN, "admin@example.test", "admin", "#root",
                UserRole.ADMIN, true));
        nextUserId = UUID.fromString("00000000-0000-0000-0000-000000000109");
        AuthRepository authRepo = mock(AuthRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        tokenGenerator = mock(TokenGenerator.class);

        when(encoder.encode(anyString())).thenAnswer(i -> "#" + i.getArgument(0, String.class));
        when(encoder.matches(anyString(), anyString())).thenAnswer(i ->
                ("#" + i.getArgument(0, String.class)).equals(i.getArgument(1, String.class)));
        when(tokenGenerator.generate(any())).thenAnswer(i -> "token:" +
                i.<AuthenticatedUserModel>getArgument(0).getId());

        when(authRepo.existsByEmail(anyString())).thenAnswer(i -> users.values().stream()
                .anyMatch(u -> u.getEmail().equals(i.getArgument(0))));
        when(authRepo.existsByLogin(anyString())).thenAnswer(i -> users.values().stream()
                .anyMatch(u -> u.getLogin().equals(i.getArgument(0))));
        when(authRepo.findByEmail(anyString())).thenAnswer(i -> users.values().stream()
                .filter(u -> u.getEmail().equals(i.getArgument(0))).findFirst());
        when(authRepo.findByLogin(anyString())).thenAnswer(i -> users.values().stream()
                .filter(u -> u.getLogin().equals(i.getArgument(0))).findFirst());
        when(authRepo.save(any())).thenAnswer(i -> {
            RegisterUserRepositoryArgs a = i.getArgument(0);
            AuthenticatedUserModel u = new AuthenticatedUserModel(nextUserId, a.getEmail(), a.getLogin(),
                    a.getPasswordHash(), a.getRole(), true);
            users.put(nextUserId, u);
            return u;
        });

        when(userRepo.findById(any())).thenAnswer(i -> Optional.ofNullable(users.get(i.getArgument(0)))
                .map(this::asUserModel));
        when(userRepo.findAll()).thenAnswer(i -> users.values().stream().map(this::asUserModel).toList());
        when(userRepo.existsByEmail(anyString())).thenAnswer(i -> users.values().stream()
                .anyMatch(u -> u.getEmail().equals(i.getArgument(0))));
        when(userRepo.existsByLogin(anyString())).thenAnswer(i -> users.values().stream()
                .anyMatch(u -> u.getLogin().equals(i.getArgument(0))));
        when(userRepo.save(any())).thenAnswer(i -> {
            CreateUserRepositoryArgs a = i.getArgument(0);
            AuthenticatedUserModel u = new AuthenticatedUserModel(nextUserId, a.getEmail(), a.getLogin(),
                    a.getPasswordHash(), a.getRole(), true);
            users.put(nextUserId, u);
            return asUserModel(u);
        });
        when(userRepo.updateProfile(any())).thenAnswer(i -> {
            UpdateUserProfileRepositoryArgs a = i.getArgument(0);
            AuthenticatedUserModel previous = users.get(a.getId());
            AuthenticatedUserModel updated = new AuthenticatedUserModel(previous.getId(),
                    a.getEmail() != null ? a.getEmail() : previous.getEmail(),
                    a.getLogin() != null ? a.getLogin() : previous.getLogin(),
                    previous.getHashedPassword(), previous.getRole(), previous.isActive());
            users.put(updated.getId(), updated);
            return asUserModel(updated);
        });
        doAnswer(i -> {
            UUID id = i.getArgument(0);
            boolean active = i.getArgument(1);
            users.computeIfPresent(id, (k, u) -> new AuthenticatedUserModel(u.getId(), u.getEmail(), u.getLogin(),
                u.getHashedPassword(), u.getRole(), active));
            return null;
        }).when(userRepo).setActive(any(), anyBoolean());
        doAnswer(i -> {
            PatchUserRoleRepositoryArgs a = i.getArgument(0);
            users.computeIfPresent(a.getId(), (k, u) -> new AuthenticatedUserModel(u.getId(), u.getEmail(), u.getLogin(),
                u.getHashedPassword(), a.getRole(), u.isActive()));
            return null;
        }).when(userRepo).patchRoleByAdmin(any());

        CurrentUser adminContext = new CurrentUser() {
            @Override public UUID getId() { return ADMIN; }
            @Override public UUID getSessionId() { return UUID.randomUUID(); }
            @Override public boolean hasAnyRole(UserRole... roles) { return Arrays.asList(roles).contains(UserRole.ADMIN); }
        };
        authService = new AuthService(authRepo, new AuthDomainMapperImpl(), encoder, tokenGenerator);
        userService = new UserService(userRepo, adminContext, new UserDomainMapperImpl(), encoder);
    }

    private UserModel asUserModel(AuthenticatedUserModel u) {
        return new UserModel(u.getId(), u.getLogin(), u.getEmail(), u.getRole(), u.isActive());
    }
    private String register() {
        return authService.register(new RegisterUserArgs("person@example.test", "person", "secret123"));
    }
    private String login() {
        return authService.login(new LoginUserArgs(null, "person", "secret123"));
    }

    @Test void registerThenLoginWithLoginOrEmailKeepsOneUser() {
        assertTrue(register().startsWith("token:"));
        assertEquals("token:" + nextUserId, login());
        assertEquals("token:" + nextUserId,
                authService.login(new LoginUserArgs("person@example.test", null, "secret123")));
        assertEquals(2, users.size()); // administrator and registered user
    }

    @Test void registerDuplicateLoginRejectedThenExistingCredentialsStillWork() {
        register();
        assertThrows(IllegalFieldValueException.class, () -> authService.register(
                new RegisterUserArgs("other@example.test", "person", "different")));
        assertEquals("token:" + nextUserId, login());
        assertEquals(2, users.size());
    }

    @Test void registerDuplicateEmailRejectedWithoutOverwritingOldAccount() {
        register();
        assertThrows(IllegalFieldValueException.class, () -> authService.register(
                new RegisterUserArgs("person@example.test", "other", "different")));
        assertEquals("#secret123", users.get(nextUserId).getHashedPassword());
        assertEquals("token:" + nextUserId, login());
    }

    @Test void registerThenDeactivateThenLoginRejectedThenReenableWorks() {
        register();
        userService.setActive(nextUserId, false);
        assertThrows(UnauthenticatedException.class, this::login);
        assertFalse(users.get(nextUserId).isActive());
        userService.setActive(nextUserId, true);
        assertTrue(login().startsWith("token:"));
    }

    @Test void registerThenChangeRoleThenNextLoginUsesNewRole() {
        register();
        userService.updateRole(new ChangeUserRoleArgs(nextUserId, UserRole.MODERATOR));
        assertEquals(UserRole.MODERATOR, users.get(nextUserId).getRole());
        login();
        var captor = org.mockito.ArgumentCaptor.forClass(AuthenticatedUserModel.class);
        verify(tokenGenerator, atLeast(2)).generate(captor.capture());
        assertEquals(UserRole.MODERATOR, captor.getAllValues().getLast().getRole());
    }

    @Test void registerThenChangeEmailAndLoginOldCredentialsDisappear() {
        register();
        userService.updateProfile(new UpdateUserProfileArgs(nextUserId, "renamed@example.test", "renamed"));
        assertThrows(UnauthenticatedException.class, this::login);
        assertEquals("token:" + nextUserId,
                authService.login(new LoginUserArgs(null, "renamed", "secret123")));
        assertEquals("token:" + nextUserId,
                authService.login(new LoginUserArgs("renamed@example.test", null, "secret123")));
    }

    @Test void renameToOccupiedEmailRejectedWithoutChangingExistingAccount() {
        register();
        assertThrows(ResourceConflictException.class,
                () -> userService.updateProfile(new UpdateUserProfileArgs(nextUserId, "admin@example.test", null)));
        assertEquals("person@example.test", users.get(nextUserId).getEmail());
        assertTrue(login().startsWith("token:"));
    }

    @Test void administratorAccountCannotBeDisabledOrDemoted() {
        register();
        assertThrows(IllegalFieldValueException.class, () -> userService.setActive(ADMIN, false));
        assertThrows(IllegalFieldValueException.class,
                () -> userService.updateRole(new ChangeUserRoleArgs(ADMIN, UserRole.USER)));
        assertEquals(UserRole.ADMIN, users.get(ADMIN).getRole());
        assertTrue(users.get(ADMIN).isActive());
    }

    @Test void cannotPromoteSecondAdministratorAndModeratorRoleRemains() {
        register();
        userService.updateRole(new ChangeUserRoleArgs(nextUserId, UserRole.MODERATOR));
        assertThrows(IllegalFieldValueException.class,
                () -> userService.updateRole(new ChangeUserRoleArgs(nextUserId, UserRole.ADMIN)));
        assertEquals(UserRole.MODERATOR, users.get(nextUserId).getRole());
    }

    @Test void wrongPasswordDoesNotGenerateAnotherTokenAfterRegistration() {
        register();
        clearInvocations(tokenGenerator);
        assertThrows(UnauthenticatedException.class,
                () -> authService.login(new LoginUserArgs(null, "person", "incorrect")));
        verifyNoInteractions(tokenGenerator);
        assertTrue(login().startsWith("token:"));
    }
}
