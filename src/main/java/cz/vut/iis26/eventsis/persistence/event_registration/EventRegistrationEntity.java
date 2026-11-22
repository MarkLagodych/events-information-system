package cz.vut.iis26.eventsis.persistence.event_registration;

import cz.vut.iis26.eventsis.persistence.event.EventEntity;
import cz.vut.iis26.eventsis.persistence.event.EventFeeEntity;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Getter
@Table(
    uniqueConstraints =
    @UniqueConstraint(columnNames = {"user_id", "event_id"})
)
@NoArgsConstructor
public class EventRegistrationEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Instant registeredAt;

    private Instant paymentConfirmedAt;

    @Column(name = "user_id", nullable = false)
    private UUID userId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "user_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_registration_user")
    )
    private UserEntity user;

    @Column(name = "event_id", nullable = false)
    private Long eventId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "event_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_registration_event")
    )
    private EventEntity event;

    @Column(name = "event_fee_id")
    private Long eventFeeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumns(
        value = {
            @JoinColumn(
                name = "event_id",
                referencedColumnName = "event_id",
                insertable = false,
                updatable = false
            ),
            @JoinColumn(
                name = "event_fee_id",
                referencedColumnName = "id",
                insertable = false,
                updatable = false
            )
        },
        foreignKey = @ForeignKey(
            name = "fk_registration_event_fee_matches_event"
        )
    )
    private EventFeeEntity eventFee;

    EventRegistrationEntity(
        Instant registeredAt,
        Instant paymentConfirmedAt,
        UUID userId,
        long eventId,
        Long eventFeeId
    ) {
        this.registeredAt = registeredAt;
        this.paymentConfirmedAt = paymentConfirmedAt;
        this.userId = userId;
        this.eventId = eventId;
        this.eventFeeId = eventFeeId;
    }

    EventRegistrationEntity(
        Instant registeredAt,
        UUID userId,
        long eventId,
        Long eventFeeId
    ) {
        this.registeredAt = registeredAt;
        this.userId = userId;
        this.eventId = eventId;
        this.eventFeeId = eventFeeId;
    }

    void confirmPayment(Instant paymentConfirmedAt) {
        this.paymentConfirmedAt = paymentConfirmedAt;
    }
}
