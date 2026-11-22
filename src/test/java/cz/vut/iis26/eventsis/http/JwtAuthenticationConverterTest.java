package cz.vut.iis26.eventsis.http;

import cz.vut.iis26.eventsis.config.security.SecurityConfig;
import cz.vut.iis26.eventsis.domain.auth.SessionService;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Optional;
import java.util.UUID;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static cz.vut.iis26.eventsis.support.Fixtures.user;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/** Tests dynamic database roles and server-side session revocation against a signed JWT's claims. */
class JwtAuthenticationConverterTest {
    private UserRepository repository;
    private SessionService sessions;
    private org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter converter;
    private final UUID tokenId = UUID.randomUUID();

    @BeforeEach void init() {
        repository = mock(UserRepository.class);
        sessions = mock(SessionService.class);
        converter = new SecurityConfig().jwtAuthenticationConverter(repository, sessions);
    }

    private Jwt jwt(String subject, String jwtRole) {
        Jwt.Builder builder = Jwt.withTokenValue("fake-but-decoded")
            .header("alg", "HS256")
            .claim("jti", tokenId.toString())
            .claim("role", jwtRole);
        if (subject != null) builder.claim("sub", subject);
        return builder.build();
    }

    @Test void missingSubjectIsRejected() {
        assertThrows(BadCredentialsException.class, () -> converter.convert(jwt(null, "USER")));
    }

    @Test void malformedSubjectIsRejected() {
        assertThrows(BadCredentialsException.class, () -> converter.convert(jwt("bad-uuid", "USER")));
    }

    @Test void removedAccountInvalidatesOldToken() {
        assertThrows(BadCredentialsException.class,
            () -> converter.convert(jwt(OWNER.toString(), "ADMIN")));
    }

    @Test void deactivatedAccountInvalidatesOldToken() {
        when(repository.findById(OWNER)).thenReturn(Optional.of(user(OWNER, UserRole.USER, false)));
        assertThrows(BadCredentialsException.class,
            () -> converter.convert(jwt(OWNER.toString(), "ADMIN")));
        verifyNoInteractions(sessions);
    }

    @Test void currentRoleComesFromDatabaseNotFromStaleJwtRoleClaim() {
        when(repository.findById(OWNER)).thenReturn(Optional.of(user(OWNER, UserRole.USER, true)));
        var authentication = converter.convert(jwt(OWNER.toString(), "ADMIN"));
        assertNotNull(authentication);
        assertTrue(authentication.getAuthorities().stream().anyMatch(a -> {
            String authority = a.getAuthority();
            assert authority != null;
            return authority.equals("ROLE_USER");
        }));
        assertFalse(authentication.getAuthorities().stream().anyMatch(a -> {
            String authority = a.getAuthority();
            assert authority != null;
            return authority.equals("ROLE_ADMIN");
        }));
        verify(sessions).recordActivity(tokenId.toString(), OWNER);
    }

    @Test void revokedSessionPreventsAuthentication() {
        when(repository.findById(OWNER)).thenReturn(Optional.of(user(OWNER, UserRole.USER, true)));
        doThrow(new BadCredentialsException("Revoked"))
            .when(sessions).recordActivity(tokenId.toString(), OWNER);
        assertThrows(BadCredentialsException.class,
            () -> converter.convert(jwt(OWNER.toString(), "USER")));
    }
}
