package cz.vut.iis26.eventsis.persistence.event_registration;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(
        uniqueConstraints =
                @jakarta.persistence.UniqueConstraint(columnNames = {"userId", "eventId"}))
@NoArgsConstructor
public class EventRegistrationEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Instant registeredAt;

    @Column(nullable = true)
    private Instant paymentConfirmedAt;

    @Column(nullable = false)
    private UUID userId;

    private long eventId;

    private long eventFeeId;

    EventRegistrationEntity(
            Instant registeredAt,
            Instant paymentConfirmedAt,
            UUID userId,
            long eventId,
            long eventFeeId) {
        this.registeredAt = registeredAt;
        this.paymentConfirmedAt = paymentConfirmedAt;
        this.userId = userId;
        this.eventId = eventId;
        this.eventFeeId = eventFeeId;
    }

    EventRegistrationEntity(Instant registeredAt, UUID userId, long eventId, long eventFeeId) {
        this.registeredAt = registeredAt;
        this.userId = userId;
        this.eventId = eventId;
        this.eventFeeId = eventFeeId;
    }

    void confirmPayment(Instant paymentConfirmedAt) {
        this.paymentConfirmedAt = paymentConfirmedAt;
    }
}
