package cz.vut.iis26.eventsis.persistence.comment;

import cz.vut.iis26.eventsis.persistence.event.EventEntity;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
public class CommentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String body;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(name = "author_id", nullable = false)
    private UUID authorId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "author_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_comment_author")
    )
    private UserEntity author;

    @Column(name = "event_id", nullable = false)
    private long eventId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "event_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_comment_event")
    )
    private EventEntity event;

    CommentEntity(
        String body,
        Instant createdAt,
        UUID authorId,
        long eventId
    ) {
        this.body = body;
        this.createdAt = createdAt;
        this.authorId = authorId;
        this.eventId = eventId;
    }

    public void patch(String body) {
        this.body = body;
    }
}
