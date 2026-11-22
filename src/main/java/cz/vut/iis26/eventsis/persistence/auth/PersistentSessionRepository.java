package cz.vut.iis26.eventsis.persistence.auth;

import cz.vut.iis26.eventsis.domain.auth.SessionRepository;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Component
public class PersistentSessionRepository implements SessionRepository {

    private final AuthSessionJpaRepository repository;

    public PersistentSessionRepository(AuthSessionJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public void create(
        UUID sessionId,
        UUID userId,
        Instant issuedAt,
        Instant expiresAt
    ) {
        repository.save(
            new AuthSessionEntity(
                sessionId,
                userId,
                issuedAt,
                expiresAt
            )
        );
    }

    @Override
    public boolean recordActivity(
        UUID sessionId,
        UUID userId,
        Instant now,
        Instant earliestAllowed
    ) {
        return repository.recordActivity(
            sessionId,
            userId,
            now,
            earliestAllowed
        ) == 1;
    }

    @Override
    public void revoke(UUID sessionId, UUID userId) {
        repository.revoke(sessionId, userId);
    }
}
