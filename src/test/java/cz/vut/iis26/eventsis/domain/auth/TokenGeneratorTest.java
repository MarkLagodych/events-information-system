package cz.vut.iis26.eventsis.domain.auth;

import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class TokenGeneratorTest {
    private JwtEncoder encoder;
    private SessionService sessions;
    private TokenGenerator generator;

    @BeforeEach void init() {
        encoder = mock(JwtEncoder.class);
        sessions = mock(SessionService.class);
        generator = new TokenGenerator(encoder, sessions);
        ReflectionTestUtils.setField(generator, "issuer", "eventis-test");
        Jwt jwt = mock(Jwt.class);
        when(jwt.getTokenValue()).thenReturn("signed.jwt.token");
        when(encoder.encode(any(JwtEncoderParameters.class))).thenReturn(jwt);
    }

    @Test void generatedJwtUsesHs256AndStandardClaims() {
        var user = new AuthenticatedUserModel(OWNER, "a@example.test", "somebody",
            "hash", UserRole.USER, true);
        assertEquals("signed.jwt.token", generator.generate(user));
        ArgumentCaptor<JwtEncoderParameters> captor = ArgumentCaptor.forClass(JwtEncoderParameters.class);
        verify(encoder).encode(captor.capture());
        var params = captor.getValue();
        assert params.getJwsHeader() != null;
        assertEquals(MacAlgorithm.HS256, params.getJwsHeader().getAlgorithm());
        var claims = params.getClaims();
        assertEquals("eventis-test", claims.getClaim("iss"));
        assertEquals(OWNER.toString(), claims.getSubject());
        assertEquals("somebody", claims.getClaim("login"));
        assertEquals("a@example.test", claims.getClaim("email"));
        assertEquals("USER", claims.getClaim("role"));
        assertNotNull(claims.getId());
        Instant issuedAt = claims.getIssuedAt();
        assert issuedAt != null;
        assertEquals(3600, Duration.between(issuedAt, claims.getExpiresAt()).toSeconds());
    }

    @Test void tokenCreatesIndependentServerSideSession() {
        var user = new AuthenticatedUserModel(OWNER, "a@example.test", "somebody",
            "hash", UserRole.USER, true);
        generator.generate(user);
        ArgumentCaptor<UUID> sid = ArgumentCaptor.forClass(UUID.class);
        ArgumentCaptor<Instant> iat = ArgumentCaptor.forClass(Instant.class);
        ArgumentCaptor<Instant> exp = ArgumentCaptor.forClass(Instant.class);
        verify(sessions).create(sid.capture(), eq(OWNER), iat.capture(), exp.capture());
        assertNotNull(sid.getValue());
        assertEquals(3600, Duration.between(iat.getValue(), exp.getValue()).toSeconds());
    }

    @Test void twoTokenIssuancesHaveDifferentSessionIds() {
        var user = new AuthenticatedUserModel(OWNER, "a@example.test", "somebody",
            "hash", UserRole.USER, true);
        generator.generate(user);
        generator.generate(user);
        ArgumentCaptor<UUID> sid = ArgumentCaptor.forClass(UUID.class);
        verify(sessions, times(2)).create(sid.capture(), eq(OWNER), any(), any());
        assertNotEquals(sid.getAllValues().get(0), sid.getAllValues().get(1));
    }
}
