package cz.vut.iis26.eventsis.domain.auth;

import java.time.Instant;
import java.util.UUID;

public interface SessionRepository {

    void create(UUID sessionId, UUID userId, Instant issuedAt, Instant expiresAt);

    boolean recordActivity(
        UUID sessionId,
        UUID userId,
        Instant now,
        Instant earliestAllowed
    );

    void revoke(UUID sessionId, UUID userId);
}
