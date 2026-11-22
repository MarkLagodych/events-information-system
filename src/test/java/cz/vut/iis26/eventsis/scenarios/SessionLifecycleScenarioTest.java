package cz.vut.iis26.eventsis.scenarios;

import cz.vut.iis26.eventsis.domain.auth.SessionRepository;
import cz.vut.iis26.eventsis.domain.auth.SessionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Stateful session workflows. The stateful fake implements the contract of SessionRepository. */
class SessionLifecycleScenarioTest {
    private record State(UUID userId, Instant expiresAt, Instant lastSeen, boolean revoked) {}
    private SessionService service;
    private final Map<UUID, State> sessions = new HashMap<>();

    @BeforeEach void setUp() {
        SessionRepository repo = mock(SessionRepository.class);
        doAnswer(inv -> {
            UUID sid = inv.getArgument(0);
            UUID user = inv.getArgument(1);
            Instant issued = inv.getArgument(2);
            Instant expires = inv.getArgument(3);
            sessions.put(sid, new State(user, expires, issued, false));
            return null;
        }).when(repo).create(any(), any(), any(), any());
        when(repo.recordActivity(any(), any(), any(), any())).thenAnswer(inv -> {
            UUID sid = inv.getArgument(0);
            UUID user = inv.getArgument(1);
            Instant now = inv.getArgument(2);
            Instant earliest = inv.getArgument(3);
            State state = sessions.get(sid);
            if (state == null || state.revoked || !state.userId.equals(user)
                    || !state.expiresAt.isAfter(now) || state.lastSeen.isBefore(earliest)) {
                return false;
            }
            sessions.put(sid, new State(state.userId, state.expiresAt, now, false));
            return true;
        });
        doAnswer(inv -> {
            UUID sid = inv.getArgument(0);
            UUID user = inv.getArgument(1);
            State state = sessions.get(sid);
            if (state != null && state.userId.equals(user)) {
                sessions.put(sid, new State(state.userId, state.expiresAt, state.lastSeen, true));
            }
            return null;
        }).when(repo).revoke(any(), any());
        service = new SessionService(repo, Duration.ofMinutes(15));
    }

    private UUID newSession(UUID user) {
        UUID sid = UUID.randomUUID();
        Instant now = Instant.now();
        service.create(sid, user, now, now.plusSeconds(3600));
        return sid;
    }

    @Test void createUseLogoutThenCannotUseAgain() {
        UUID sid = newSession(OWNER);
        service.recordActivity(sid.toString(), OWNER);
        assertFalse(sessions.get(sid).revoked);
        service.logout(sid, OWNER);
        assertTrue(sessions.get(sid).revoked);
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OWNER));
    }

    @Test void foreignUserCannotUseSessionAndOwnerStillCan() {
        UUID sid = newSession(OWNER);
        Instant before = sessions.get(sid).lastSeen;
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OTHER));
        assertEquals(before, sessions.get(sid).lastSeen);
        assertDoesNotThrow(() -> service.recordActivity(sid.toString(), OWNER));
    }

    @Test void foreignLogoutDoesNotRevokeOwnersSession() {
        UUID sid = newSession(OWNER);
        service.logout(sid, OTHER);
        assertFalse(sessions.get(sid).revoked);
        assertDoesNotThrow(() -> service.recordActivity(sid.toString(), OWNER));
    }

    @Test void inactiveSessionCannotBeRevivedByNewActivity() {
        UUID sid = newSession(OWNER);
        State old = sessions.get(sid);
        sessions.put(sid, new State(old.userId, old.expiresAt,
                Instant.now().minus(Duration.ofMinutes(16)), false));
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OWNER));
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OWNER));
        assertEquals(old.expiresAt, sessions.get(sid).expiresAt);
    }

    @Test void jwtExpiryRejectsActivityEvenWithinInactivityWindow() {
        UUID sid = newSession(OWNER);
        State old = sessions.get(sid);
        sessions.put(sid, new State(old.userId, Instant.now().minusSeconds(1), Instant.now(), false));
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OWNER));
        assertFalse(sessions.get(sid).revoked);
    }

    @Test void revokingOneSessionDoesNotAffectOthersOfSameUser() {
        UUID first = newSession(OWNER);
        UUID second = newSession(OWNER);
        service.recordActivity(first.toString(), OWNER);
        service.logout(first, OWNER);
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(first.toString(), OWNER));
        assertDoesNotThrow(() -> service.recordActivity(second.toString(), OWNER));
        assertEquals(2, sessions.size());
    }

    @Test void twoUsersAndTwoSessionsAreIsolated() {
        UUID first = newSession(OWNER);
        UUID second = newSession(OTHER);
        service.recordActivity(first.toString(), OWNER);
        service.recordActivity(second.toString(), OTHER);
        service.logout(first, OWNER);
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(first.toString(), OWNER));
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(second.toString(), OWNER));
        assertDoesNotThrow(() -> service.recordActivity(second.toString(), OTHER));
    }

    @Test void logoutTwiceDoesNotRestoreSession() {
        UUID sid = newSession(OWNER);
        service.logout(sid, OWNER);
        service.logout(sid, OWNER);
        assertTrue(sessions.get(sid).revoked);
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(sid.toString(), OWNER));
    }

    @Test void malformedTokenCannotChangeExistingSession() {
        UUID sid = newSession(OWNER);
        assertThrows(BadCredentialsException.class, () -> service.recordActivity("invalid", OWNER));
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(null, OWNER));
        assertDoesNotThrow(() -> service.recordActivity(sid.toString(), OWNER));
    }
}
