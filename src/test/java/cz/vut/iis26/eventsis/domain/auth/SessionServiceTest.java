package cz.vut.iis26.eventsis.domain.auth;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static cz.vut.iis26.eventsis.support.Fixtures.OWNER;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class SessionServiceTest {
    private final SessionRepository repository = mock(SessionRepository.class);
    private final SessionService service = new SessionService(repository, Duration.ofMinutes(15));

    @Test void timeoutMustBePositive() {
        assertAll(
            () -> assertThrows(IllegalArgumentException.class,
                () -> new SessionService(repository, Duration.ZERO)),
            () -> assertThrows(IllegalArgumentException.class,
                () -> new SessionService(repository, Duration.ofSeconds(-1)))
        );
    }

    @Test void createPersistsSessionBoundToUser() {
        UUID sid = UUID.randomUUID();
        Instant now = Instant.now();
        service.create(sid, OWNER, now, now.plusSeconds(3600));
        verify(repository).create(sid, OWNER, now, now.plusSeconds(3600));
    }

    @Test void activityUpdatesSessionWhenStillActive() {
        UUID sid = UUID.randomUUID();
        when(repository.recordActivity(eq(sid), eq(OWNER), any(), any())).thenReturn(true);
        assertDoesNotThrow(() -> service.recordActivity(sid.toString(), OWNER));
        verify(repository).recordActivity(eq(sid), eq(OWNER), any(), any());
    }

    @Test void activityRejectsExpiredRevokedOrForeignSession() {
        UUID sid = UUID.randomUUID();
        assertThrows(BadCredentialsException.class,
            () -> service.recordActivity(sid.toString(), OWNER));
    }

    @Test void activityRejectsMissingSessionId() {
        assertThrows(BadCredentialsException.class, () -> service.recordActivity(null, OWNER));
        verify(repository, never()).recordActivity(any(), any(), any(), any());
    }

    @Test void activityRejectsMalformedSessionId() {
        assertThrows(BadCredentialsException.class, () -> service.recordActivity("not-a-uuid", OWNER));
        verifyNoInteractions(repository);
    }

    @Test void inactivityWindowIsExactlyConfiguredInterval() {
        UUID sid = UUID.randomUUID();
        when(repository.recordActivity(eq(sid), eq(OWNER), any(), any())).thenAnswer(inv -> {
            Instant now = inv.getArgument(2);
            Instant earliest = inv.getArgument(3);
            assertEquals(Duration.ofMinutes(15), Duration.between(earliest, now));
            return true;
        });
        service.recordActivity(sid.toString(), OWNER);
    }

    @Test void logoutRevokesOnlyGivenUsersSession() {
        UUID sid = UUID.randomUUID();
        service.logout(sid, OWNER);
        verify(repository).revoke(sid, OWNER);
    }
}
