package cz.vut.iis26.eventsis.persistence.review;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;
import lombok.Getter;

@Entity
@Getter
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"authorId", "eventId"}))
public class ReviewEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int rating;

    @Column(nullable = false)
    private UUID authorId;

    private long eventId;

    ReviewEntity(int rating, UUID authorId, long eventId) {
        this.rating = rating;
        this.authorId = authorId;
        this.eventId = eventId;
    }

    public void patch(int rating) {
        this.rating = rating;
    }
}
