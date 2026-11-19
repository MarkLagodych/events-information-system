package cz.vut.iis26.eventsis.persistence.event;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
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

    @Column(name = "event_id")
    private long eventId;

    EventFeeEntity(String name, BigDecimal price, long eventId) {
        this.name = name;
        this.price = price;
        this.eventId = eventId;
    }

    void patch(String name, BigDecimal price) {
        this.name = name;
        this.price = price;
    }
}
