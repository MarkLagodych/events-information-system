package cz.vut.iis26.eventsis.persistence.event;

import jakarta.persistence.*;

import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
    uniqueConstraints = @UniqueConstraint(
        name = "uq_event_fee_event_id",
        columnNames = {"event_id", "id"}
    )
)
@Getter
@NoArgsConstructor
public class EventFeeEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(
        name = "event_id",
        nullable = false,
        insertable = false,
        updatable = false
    )
    private Long eventId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "event_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_event_fee_event")
    )
    private EventEntity event;

    EventFeeEntity(String name, BigDecimal price) {
        this.name = name;
        this.price = price;
    }

    void assignToEvent(EventEntity event) {
        this.event = event;
    }

    void patch(String name, BigDecimal price) {
        this.name = name;
        this.price = price;
    }
}
