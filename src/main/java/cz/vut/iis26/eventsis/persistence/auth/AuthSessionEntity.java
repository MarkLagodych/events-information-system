package cz.vut.iis26.eventsis.persistence.auth;

import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Getter
@NoArgsConstructor
public class AuthSessionEntity {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "user_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_auth_session_user")
    )
    private UserEntity user;

    @Column(nullable = false)
    private Instant lastActivityAt;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private boolean revoked = false;

    public AuthSessionEntity(
        UUID id,
        UUID userId,
        Instant issuedAt,
        Instant expiresAt
    ) {
        this.id = id;
        this.userId = userId;
        this.lastActivityAt = issuedAt;
        this.expiresAt = expiresAt;
    }
}
