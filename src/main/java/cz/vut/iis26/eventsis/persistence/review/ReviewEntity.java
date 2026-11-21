package cz.vut.iis26.eventsis.persistence.review;

import cz.vut.iis26.eventsis.persistence.event.EventEntity;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.*;

import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"author_id", "event_id"}
    )
)
@NoArgsConstructor
public class ReviewEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int rating;

    @Column(name = "author_id", nullable = false)
    private UUID authorId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "author_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_review_author")
    )
    private UserEntity author;

    @Column(name = "event_id", nullable = false)
    private long eventId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "event_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_review_event")
    )
    private EventEntity event;

    ReviewEntity(int rating, UUID authorId, long eventId) {
        this.rating = rating;
        this.authorId = authorId;
        this.eventId = eventId;
    }

    public void patch(int rating) {
        this.rating = rating;
    }
}
