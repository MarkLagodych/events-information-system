package cz.vut.iis26.eventsis.persistence.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.UUID;

public interface AuthSessionJpaRepository
    extends JpaRepository<AuthSessionEntity, UUID> {

    @Modifying
    @Query("""
        UPDATE AuthSessionEntity s
        SET s.lastActivityAt = :now
        WHERE s.id = :sessionId
          AND s.userId = :userId
          AND s.revoked = false
          AND s.expiresAt > :now
          AND s.lastActivityAt > :earliestAllowed
        """)
    int recordActivity(
        @Param("sessionId") UUID sessionId,
        @Param("userId") UUID userId,
        @Param("now") Instant now,
        @Param("earliestAllowed") Instant earliestAllowed
    );

    @Modifying
    @Query("""
        UPDATE AuthSessionEntity s
        SET s.revoked = true
        WHERE s.id = :sessionId
          AND s.userId = :userId
        """)
    void revoke(
        @Param("sessionId") UUID sessionId,
        @Param("userId") UUID userId
    );
}
