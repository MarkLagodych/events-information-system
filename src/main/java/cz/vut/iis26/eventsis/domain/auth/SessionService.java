package cz.vut.iis26.eventsis.domain.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Service
public class SessionService {

    private final SessionRepository repository;
    private final Duration inactivityTimeout;

    public SessionService(
        SessionRepository repository,
        @Value("${jwt.inactivity-timeout:PT15M}") Duration inactivityTimeout
    ) {
        if (inactivityTimeout.isZero() || inactivityTimeout.isNegative()) {
            throw new IllegalArgumentException(
                "JWT inactivity timeout must be positive."
            );
        }

        this.repository = repository;
        this.inactivityTimeout = inactivityTimeout;
    }

    @Transactional
    public void create(
        UUID sessionId,
        UUID userId,
        Instant issuedAt,
        Instant expiresAt
    ) {
        repository.create(sessionId, userId, issuedAt, expiresAt);
    }

    @Transactional
    public void recordActivity(String tokenId, UUID userId) {
        UUID sessionId = parseTokenId(tokenId);

        Instant now = Instant.now();
        Instant earliestAllowed = now.minus(inactivityTimeout);

        if (!repository.recordActivity(
            sessionId,
            userId,
            now,
            earliestAllowed
        )) {
            throw new BadCredentialsException(
                "Session expired due to inactivity or was revoked. Please log in again."
            );
        }
    }

    @Transactional
    public void logout(UUID sessionId, UUID userId) {
        repository.revoke(sessionId, userId);
    }

    private UUID parseTokenId(String tokenId) {
        if (tokenId == null) {
            throw new BadCredentialsException("Missing JWT ID.");
        }

        try {
            return UUID.fromString(tokenId);
        } catch (IllegalArgumentException ex) {
            throw new BadCredentialsException("Invalid JWT ID.", ex);
        }
    }
}
