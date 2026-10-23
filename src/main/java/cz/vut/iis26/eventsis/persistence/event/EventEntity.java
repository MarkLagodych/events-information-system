package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
public class EventEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = true)
    private String description;

    @Column(nullable = false)
    private Instant startsAt;

    @Column(nullable = false)
    private Instant endsAt;

    @Column(nullable = true)
    private Integer capacity;

    private boolean advancePaymentRequired;

    private long categoryId;

    private long venueId;

    @Column(nullable = true)
    private UUID organizerId;

    @Column(nullable = true)
    private UUID reviewedById;

    @Column(nullable = false)
    private ApprovalStatus status;

    @Column(nullable = true)
    private String rejectionReason;

    @Setter
    @OneToMany
    @JoinColumn(name = "event_id")
    private List<EventFeeEntity> fees = new ArrayList<>();

    EventEntity(
            String title,
            String description,
            Instant startsAt,
            Instant endsAt,
            Integer capacity,
            boolean advancePaymentRequired,
            long categoryId,
            long venueId,
            UUID organizerId,
            List<EventFeeEntity> fees,
            UUID reviewedById,
            ApprovalStatus status,
            String rejectionReason) {
        this.title = title;
        this.description = description;
        this.startsAt = startsAt;
        this.endsAt = endsAt;
        this.capacity = capacity;
        this.advancePaymentRequired = advancePaymentRequired;
        this.categoryId = categoryId;
        this.venueId = venueId;
        this.organizerId = organizerId;
        this.fees = fees;
        this.reviewedById = reviewedById;
        this.status = status;
        this.rejectionReason = rejectionReason;
    }

    EventEntity(
            String title,
            String description,
            Instant startsAt,
            Instant endsAt,
            Integer capacity,
            boolean advancePaymentRequired,
            long categoryId,
            long venueId,
            UUID organizerId,
            List<EventFeeEntity> fees) {
        this.title = title;
        this.description = description;
        this.startsAt = startsAt;
        this.endsAt = endsAt;
        this.capacity = capacity;
        this.advancePaymentRequired = advancePaymentRequired;
        this.categoryId = categoryId;
        this.venueId = venueId;
        this.organizerId = organizerId;
        this.fees = fees;
        this.status = ApprovalStatus.PENDING;
    }

    void review(ApprovalStatus status, UUID reviewedById) {
        this.status = status;
        this.reviewedById = reviewedById;
    }

    void reject(String rejectionReason, UUID reviewedById) {
        this.status = ApprovalStatus.REJECTED;
        this.rejectionReason = rejectionReason;
        this.reviewedById = reviewedById;
    }

    void patch(
            String title,
            String description,
            Instant startsAt,
            Instant endsAt,
            Integer capacity,
            boolean advancePaymentRequired,
            ApprovalStatus status,
            String rejectionReason,
            List<EventFeeEntity> fees,
            Long categoryId,
            Long venueId) {
        this.title = title;
        this.description = description;
        this.startsAt = startsAt;
        this.endsAt = endsAt;
        this.capacity = capacity;
        this.advancePaymentRequired = advancePaymentRequired;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.categoryId = categoryId;
        this.venueId = venueId;
        this.fees = fees;
    }
}
