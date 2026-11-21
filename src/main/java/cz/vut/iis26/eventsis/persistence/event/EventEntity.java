package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Getter
@NoArgsConstructor
public class EventEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(nullable = false)
    private Instant startsAt;

    @Column(nullable = false)
    private Instant endsAt;

    private Integer capacity;

    private boolean advancePaymentRequired;

    private long categoryId;

    private long venueId;

    private UUID organizerId;

    private UUID reviewedById;

    @Column(nullable = false)
    private ApprovalStatus status;

    private String rejectionReason;

    @Setter
    @OneToMany(
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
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
        String rejectionReason
    ) {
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
        List<EventFeeEntity> fees
    ) {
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
        Boolean advancePaymentRequired,
        ApprovalStatus status,
        String rejectionReason,
        List<EventFeeEntity> fees,
        Long categoryId,
        Long venueId
    ) {
        if (title != null) {
            this.title = title;
        }

        if (description != null) {
            this.description = description;
        }

        if (startsAt != null) {
            this.startsAt = startsAt;
        }

        if (endsAt != null) {
            this.endsAt = endsAt;
        }

        if (capacity != null) {
            this.capacity = capacity;
        }

        if (advancePaymentRequired != null) {
            this.advancePaymentRequired = advancePaymentRequired;
        }

        if (status != null) {
            this.status = status;
        }

        if (rejectionReason != null) {
            this.rejectionReason = rejectionReason;
        }

        if (fees != null) {
            this.fees.clear();
            this.fees.addAll(fees);
        }

        if (categoryId != null) {
            this.categoryId = categoryId;
        }

        if (venueId != null) {
            this.venueId = venueId;
        }
    }
}
