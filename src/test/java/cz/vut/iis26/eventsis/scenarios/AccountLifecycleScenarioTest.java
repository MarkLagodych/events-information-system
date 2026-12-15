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
    private final Map<UUID, AuthenticatedUserModel> users =
        new LinkedHashMap<>();

    private AuthService authService;
    private UserService userService;
    private TokenGenerator tokenGenerator;
    private UUID nextUserId;
    private UUID actorId;

    @BeforeEach void setUp() {
        users.clear();
        actorId = ADMIN;

        users.put(ADMIN, new AuthenticatedUserModel(
            ADMIN,
            "admin@example.test",
            "admin",
            "#root",
            UserRole.ADMIN,
            true
        ));

        nextUserId =
            UUID.fromString("00000000-0000-0000-0000-000000000109");

        AuthRepository authRepo = mock(AuthRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        tokenGenerator = mock(TokenGenerator.class);

        when(encoder.encode(anyString())).thenAnswer(i ->
            "#" + i.getArgument(0, String.class)
        );

        when(encoder.matches(anyString(), anyString())).thenAnswer(i ->
            ("#" + i.getArgument(0, String.class))
                .equals(i.getArgument(1, String.class))
        );

        when(tokenGenerator.generate(any())).thenAnswer(i ->
            "token:" + i.<AuthenticatedUserModel>getArgument(0).getId()
        );

        when(authRepo.existsByEmail(anyString())).thenAnswer(i ->
            users.values().stream()
                .anyMatch(u ->
                    u.getEmail().equals(i.getArgument(0, String.class))
                )
        );

        when(authRepo.existsByLogin(anyString())).thenAnswer(i ->
            users.values().stream()
                .anyMatch(u ->
                    u.getLogin().equals(i.getArgument(0, String.class))
                )
        );

        when(authRepo.findByEmail(anyString())).thenAnswer(i ->
            users.values().stream()
                .filter(u ->
                    u.getEmail().equals(i.getArgument(0, String.class))
                )
                .findFirst()
        );

        when(authRepo.findByLogin(anyString())).thenAnswer(i ->
            users.values().stream()
                .filter(u ->
                    u.getLogin().equals(i.getArgument(0, String.class))
                )
                .findFirst()
        );

        when(authRepo.save(any())).thenAnswer(i -> {
            RegisterUserRepositoryArgs a = i.getArgument(0);

            AuthenticatedUserModel u = new AuthenticatedUserModel(
                nextUserId,
                a.getEmail(),
                a.getLogin(),
                a.getPasswordHash(),
                a.getRole(),
                true
            );

            users.put(nextUserId, u);

            return u;
        });

        when(userRepo.findById(any())).thenAnswer(i ->
            Optional.ofNullable(users.get(i.getArgument(0, UUID.class)))
                .map(this::asUserModel)
        );

        when(userRepo.existsByEmail(anyString())).thenAnswer(i ->
            users.values().stream()
                .anyMatch(u ->
                    u.getEmail().equals(i.getArgument(0, String.class))
                )
        );

        when(userRepo.existsByLogin(anyString())).thenAnswer(i ->
            users.values().stream()
                .anyMatch(u ->
                    u.getLogin().equals(i.getArgument(0, String.class))
                )
        );

        when(userRepo.save(any())).thenAnswer(i -> {
            CreateUserRepositoryArgs a = i.getArgument(0);

            AuthenticatedUserModel u = new AuthenticatedUserModel(
                nextUserId,
                a.getEmail(),
                a.getLogin(),
                a.getPasswordHash(),
                a.getRole(),
                true
            );

            users.put(nextUserId, u);

            return asUserModel(u);
        });

        when(userRepo.updateProfile(any())).thenAnswer(i -> {
            UpdateUserProfileRepositoryArgs a = i.getArgument(0);

            AuthenticatedUserModel previous = users.get(a.getId());

            AuthenticatedUserModel updated = new AuthenticatedUserModel(
                previous.getId(),
                a.getEmail() != null
                    ? a.getEmail()
                    : previous.getEmail(),
                a.getLogin() != null
                    ? a.getLogin()
                    : previous.getLogin(),
                a.getPasswordHash() != null
                    ? a.getPasswordHash()
                    : previous.getHashedPassword(),
                previous.getRole(),
                previous.isActive()
            );

            users.put(updated.getId(), updated);

            return asUserModel(updated);
        });

        doAnswer(i -> {
            UUID id = i.getArgument(0, UUID.class);
            boolean active = i.getArgument(1);

            users.computeIfPresent(id, (_, u) ->
                new AuthenticatedUserModel(
                    u.getId(),
                    u.getEmail(),
                    u.getLogin(),
                    u.getHashedPassword(),
                    u.getRole(),
                    active
                )
            );

            return null;
        }).when(userRepo).setActive(any(), anyBoolean());

        doAnswer(i -> {
            PatchUserRoleRepositoryArgs a = i.getArgument(0);

            users.computeIfPresent(a.getId(), (_, u) ->
                new AuthenticatedUserModel(
                    u.getId(),
                    u.getEmail(),
                    u.getLogin(),
                    u.getHashedPassword(),
                    a.getRole(),
                    u.isActive()
                )
            );

            return null;
        }).when(userRepo).patchRoleByAdmin(any());

        CurrentUser adminContext = new CurrentUser() {
            @Override public UUID getId() {
                return actorId;
            }

            @Override public UUID getSessionId() {
                return UUID.randomUUID();
            }

            @Override public boolean hasAnyRole(UserRole... roles) {
                return Arrays.asList(roles).contains(users.get(actorId).getRole());
            }
        };

        authService = new AuthService(
            authRepo,
            new AuthDomainMapperImpl(),
            encoder,
            tokenGenerator
        );

        userService = new UserService(
            userRepo,
            adminContext,
            new UserDomainMapperImpl(),
            encoder
        );
    }

    private UserModel asUserModel(AuthenticatedUserModel u) {
        return new UserModel(
            u.getId(),
            u.getLogin(),
            u.getEmail(),
            u.getRole(),
            u.isActive()
        );
    }

    private String register() {
        return authService.register(new RegisterUserArgs(
            "person@example.test", "person", "secret123"
        ));
    }

    private String login() {
        return authService.login(
            new LoginUserArgs(null, "person", "secret123")
        );
    }

    @Test void registerThenLoginWithLoginOrEmailKeepsOneUser() {
        assertTrue(register().startsWith("token:"));
        assertEquals("token:" + nextUserId, login());

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                "person@example.test", null, "secret123"
            )));

        assertEquals(2, users.size());
    }

    @Test void registerDuplicateLoginRejectedThenExistingCredentialsStillWork() {
        register();

        assertThrows(IllegalFieldValueException.class,
            () -> authService.register(new RegisterUserArgs(
                "other@example.test", "person", "different"
            )));

        assertEquals("token:" + nextUserId, login());
        assertEquals(2, users.size());
    }

    @Test void registerDuplicateEmailRejectedWithoutOverwritingOldAccount() {
        register();

        assertThrows(IllegalFieldValueException.class,
            () -> authService.register(new RegisterUserArgs(
                "person@example.test", "other", "different"
            )));

        assertEquals(
            "#secret123",
            users.get(nextUserId).getHashedPassword()
        );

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

        userService.updateRole(
            new ChangeUserRoleArgs(nextUserId, UserRole.MODERATOR)
        );

        assertEquals(
            UserRole.MODERATOR,
            users.get(nextUserId).getRole()
        );

        login();

        var captor =
            org.mockito.ArgumentCaptor.forClass(AuthenticatedUserModel.class);

        verify(tokenGenerator, atLeast(2))
            .generate(captor.capture());

        assertEquals(
            UserRole.MODERATOR,
            captor.getAllValues().getLast().getRole()
        );
    }

    @Test void registerThenChangeEmailAndLoginOldCredentialsDisappear() {
        register();

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId,
            "renamed@example.test",
            "renamed",
            null
        ));

        assertThrows(UnauthenticatedException.class, this::login);

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "renamed", "secret123"
            )));

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                "renamed@example.test", null, "secret123"
            )));
    }

    @Test void renameToOccupiedEmailRejectedWithoutChangingExistingAccount() {
        register();

        assertThrows(ResourceConflictException.class,
            () -> userService.updateProfile(new UpdateUserProfileArgs(
                nextUserId, "admin@example.test", null, null
            )));

        assertEquals(
            "person@example.test",
            users.get(nextUserId).getEmail()
        );

        assertTrue(login().startsWith("token:"));
    }

    @Test void administratorAccountCannotBeDisabledOrDemoted() {
        register();

        assertThrows(IllegalFieldValueException.class,
            () -> userService.setActive(ADMIN, false));

        assertThrows(IllegalFieldValueException.class,
            () -> userService.updateRole(
                new ChangeUserRoleArgs(ADMIN, UserRole.USER)
            ));

        assertEquals(UserRole.ADMIN, users.get(ADMIN).getRole());
        assertTrue(users.get(ADMIN).isActive());
    }

    @Test void cannotPromoteSecondAdministratorAndModeratorRoleRemains() {
        register();

        userService.updateRole(
            new ChangeUserRoleArgs(nextUserId, UserRole.MODERATOR)
        );

        assertThrows(IllegalFieldValueException.class,
            () -> userService.updateRole(
                new ChangeUserRoleArgs(nextUserId, UserRole.ADMIN)
            ));

        assertEquals(
            UserRole.MODERATOR,
            users.get(nextUserId).getRole()
        );
    }

    @Test void wrongPasswordDoesNotGenerateAnotherTokenAfterRegistration() {
        register();

        clearInvocations(tokenGenerator);

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                null, "person", "incorrect"
            )));

        verifyNoInteractions(tokenGenerator);

        assertTrue(login().startsWith("token:"));
    }

    @Test void userCanChangeOwnPasswordAndLogInAgain() {
        register();
        actorId = nextUserId;

        userService.updateMe(null, null, "newPassword123");

        assertThrows(UnauthenticatedException.class, this::login);

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "person", "newPassword123"
            )));

        assertEquals("#root", users.get(ADMIN).getHashedPassword());
    }

    @Test void passwordChangeInvalidatesOldPasswordAndEnablesNewPassword() {
        register();

        assertEquals("token:" + nextUserId, login());

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "newPassword123"
        ));

        assertEquals(
            "#newPassword123",
            users.get(nextUserId).getHashedPassword()
        );

        clearInvocations(tokenGenerator);

        assertThrows(UnauthenticatedException.class, this::login);

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                "person@example.test", null, "secret123"
            )));

        verifyNoInteractions(tokenGenerator);

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "person", "newPassword123"
            )));

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                "person@example.test", null, "newPassword123"
            )));
    }

    @Test void passwordOnlyUpdatePreservesOtherProfileFields() {
        register();

        userService.updateRole(
            new ChangeUserRoleArgs(nextUserId, UserRole.MODERATOR)
        );

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "newPassword123"
        ));

        var updated = users.get(nextUserId);

        assertAll(
            () -> assertEquals(nextUserId, updated.getId()),
            () -> assertEquals("person", updated.getLogin()),
            () -> assertEquals(
                "person@example.test", updated.getEmail()
            ),
            () -> assertEquals(UserRole.MODERATOR, updated.getRole()),
            () -> assertTrue(updated.isActive()),
            () -> assertEquals(
                "#newPassword123", updated.getHashedPassword()
            )
        );

        assertEquals(2, users.size());
    }

    @Test void changingEmailAndLoginWithoutPasswordPreservesPasswordHash() {
        register();

        String originalHash =
            users.get(nextUserId).getHashedPassword();

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, "updated@example.test", "updated", null
        ));

        assertEquals(
            originalHash,
            users.get(nextUserId).getHashedPassword()
        );

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "updated", "secret123"
            )));
    }

    @Test void emailLoginAndPasswordCanBeChangedTogether() {
        register();

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId,
            "updated@example.test",
            "updated",
            "newPassword123"
        ));

        assertThrows(UnauthenticatedException.class, this::login);

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                null, "updated", "secret123"
            )));

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                "person@example.test", null, "newPassword123"
            )));

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "updated", "newPassword123"
            )));

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                "updated@example.test", null, "newPassword123"
            )));

        assertEquals(2, users.size());
    }

    @Test void invalidPasswordChangePreservesEntireAccount() {
        register();

        assertThrows(IllegalFieldValueException.class,
            () -> userService.updateProfile(new UpdateUserProfileArgs(
                nextUserId,
                "updated@example.test",
                "updated",
                "short"
            )));

        var existing = users.get(nextUserId);

        assertAll(
            () -> assertEquals("person", existing.getLogin()),
            () -> assertEquals(
                "person@example.test", existing.getEmail()
            ),
            () -> assertEquals(
                "#secret123", existing.getHashedPassword()
            )
        );

        assertEquals("token:" + nextUserId, login());
    }

    @Test void duplicateEmailPreventsPasswordChangeAndPreservesCredentials() {
        register();

        assertThrows(ResourceConflictException.class,
            () -> userService.updateProfile(new UpdateUserProfileArgs(
                nextUserId,
                "admin@example.test",
                null,
                "newPassword123"
            )));

        assertEquals(
            "person@example.test",
            users.get(nextUserId).getEmail()
        );

        assertEquals(
            "#secret123",
            users.get(nextUserId).getHashedPassword()
        );

        assertEquals("token:" + nextUserId, login());
    }

    @Test void repeatedPasswordChangeOnlyAcceptsLatestPassword() {
        register();

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "secondPassword123"
        ));

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "thirdPassword123"
        ));

        assertThrows(UnauthenticatedException.class, this::login);

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                null, "person", "secondPassword123"
            )));

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "person", "thirdPassword123"
            )));
    }

    @Test void passwordChangeDoesNotReactivateDisabledAccount() {
        register();

        userService.setActive(nextUserId, false);

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "newPassword123"
        ));

        assertFalse(users.get(nextUserId).isActive());

        assertEquals(
            "#newPassword123",
            users.get(nextUserId).getHashedPassword()
        );

        assertThrows(UnauthenticatedException.class,
            () -> authService.login(new LoginUserArgs(
                null, "person", "newPassword123"
            )));

        userService.setActive(nextUserId, true);

        assertEquals("token:" + nextUserId,
            authService.login(new LoginUserArgs(
                null, "person", "newPassword123"
            )));
    }

    @Test void changingUsersPasswordDoesNotAffectOtherAccounts() {
        register();

        String adminHash =
            users.get(ADMIN).getHashedPassword();

        userService.updateProfile(new UpdateUserProfileArgs(
            nextUserId, null, null, "newPassword123"
        ));

        assertEquals(
            adminHash,
            users.get(ADMIN).getHashedPassword()
        );

        assertEquals(
            "#newPassword123",
            users.get(nextUserId).getHashedPassword()
        );

        assertEquals(2, users.size());
    }
}
