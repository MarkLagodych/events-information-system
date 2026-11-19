package cz.vut.iis26.eventsis.persistence.comment;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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

    @Column(nullable = false)
    private UUID authorId;

    private long eventId;

    CommentEntity(String body, Instant createdAt, UUID authorId, long eventId) {
        this.body = body;
        this.createdAt = createdAt;
        this.authorId = authorId;
        this.eventId = eventId;
    }

    public void patch(String body) {
        this.body = body;
    }
}
