package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.auth.args.LoginUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserArgs;
import cz.vut.iis26.eventsis.domain.auth.args.RegisterUserRepositoryArgs;
import cz.vut.iis26.eventsis.domain.auth.mapper.AuthDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthenticatedException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private AuthRepository repository;
    private AuthDomainMapper mapper;
    private PasswordEncoder passwordEncoder;
    private TokenGenerator generator;
    private AuthService service;

    @BeforeEach void setUp() {
        repository = mock(AuthRepository.class);
        mapper = mock(AuthDomainMapper.class);
        passwordEncoder = mock(PasswordEncoder.class);
        generator = mock(TokenGenerator.class);
        service = new AuthService(repository, mapper, passwordEncoder, generator);
    }

    @Test void registrationRejectsDuplicateLoginWithoutSaving() {
        when(repository.existsByLogin("existing")).thenReturn(true);
        assertThrows(IllegalFieldValueException.class,
            () -> service.register(new RegisterUserArgs("a@example.test", "existing", "password123")));
        verify(repository, never()).save(any());
        verify(generator, never()).generate(any());
    }

    @Test void registrationRejectsDuplicateEmailWithoutSaving() {
        when(repository.existsByEmail("taken@example.test")).thenReturn(true);
        assertThrows(IllegalFieldValueException.class,
            () -> service.register(new RegisterUserArgs("taken@example.test", "newlogin", "password123")));
        verify(repository, never()).save(any());
    }

    @Test void registrationHashesPasswordAndSetsUserRole() {
        var args = new RegisterUserArgs("a@example.test", "newlogin", "password123");
        var stored = new AuthenticatedUserModel(OWNER, args.getEmail(), args.getLogin(), "HASH", UserRole.USER, true);
        when(passwordEncoder.encode("password123")).thenReturn("HASH");
        when(mapper.fromRegisterArgs(args, "HASH", UserRole.USER))
            .thenReturn(new RegisterUserRepositoryArgs(args.getEmail(), args.getLogin(), "HASH", UserRole.USER));
        when(repository.save(any(RegisterUserRepositoryArgs.class))).thenReturn(stored);
        when(generator.generate(stored)).thenReturn("jwt");
        assertEquals("jwt", service.register(args));
        verify(passwordEncoder).encode("password123");
        verify(mapper).fromRegisterArgs(args, "HASH", UserRole.USER);
        verify(generator).generate(stored);
    }

    @Test void loginUsingEmailReturnsToken() {
        var stored = new AuthenticatedUserModel(OWNER, "a@example.test", "login", "hash", UserRole.USER, true);
        when(repository.findByEmail("a@example.test")).thenReturn(Optional.of(stored));
        when(passwordEncoder.matches("password123", "hash")).thenReturn(true);
        when(generator.generate(stored)).thenReturn("jwt");
        assertEquals("jwt", service.login(new LoginUserArgs("a@example.test", null, "password123")));
        verify(repository, never()).findByLogin(anyString());
    }

    @Test void loginUsingLoginReturnsToken() {
        var stored = new AuthenticatedUserModel(OWNER, "a@example.test", "login", "hash", UserRole.USER, true);
        when(repository.findByLogin("login")).thenReturn(Optional.of(stored));
        when(passwordEncoder.matches("password123", "hash")).thenReturn(true);
        when(generator.generate(stored)).thenReturn("jwt");
        assertEquals("jwt", service.login(new LoginUserArgs(null, "login", "password123")));
    }

    @Test void loginRejectsNullPassword() {
        assertThrows(UnauthenticatedException.class,
            () -> service.login(new LoginUserArgs(null, "login", null)));
        verifyNoInteractions(repository, generator);
    }

    @Test void loginRejectsWhitespacePassword() {
        assertThrows(UnauthenticatedException.class,
            () -> service.login(new LoginUserArgs(null, "login", " \t ")));
    }

    @Test void loginRequiresExactlyOneIdentity() {
        assertAll(
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.login(new LoginUserArgs(null, null, "password123"))),
            () -> assertThrows(IllegalFieldValueException.class,
                () -> service.login(new LoginUserArgs("a@example.test", "login", "password123")))
        );
    }

    @Test void loginRejectsUnknownUser() {
        assertThrows(UnauthenticatedException.class,
            () -> service.login(new LoginUserArgs(null, "unknown", "password123")));
        verify(generator, never()).generate(any());
    }

    @Test void loginRejectsBadPassword() {
        var stored = new AuthenticatedUserModel(OWNER, "a@example.test", "login", "hash", UserRole.USER, true);
        when(repository.findByLogin("login")).thenReturn(Optional.of(stored));
        assertThrows(UnauthenticatedException.class,
            () -> service.login(new LoginUserArgs(null, "login", "badpass")));
        verify(generator, never()).generate(any());
    }

    @Test void loginRejectsDisabledAccountEvenWithCorrectPassword() {
        var stored = new AuthenticatedUserModel(OWNER, "a@example.test", "login", "hash", UserRole.USER, false);
        when(repository.findByLogin("login")).thenReturn(Optional.of(stored));
        when(passwordEncoder.matches("password123", "hash")).thenReturn(true);
        assertThrows(UnauthenticatedException.class,
            () -> service.login(new LoginUserArgs(null, "login", "password123")));
        verify(generator, never()).generate(any());
    }
}
