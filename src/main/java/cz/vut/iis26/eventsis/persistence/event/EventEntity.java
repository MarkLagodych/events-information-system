package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.persistence.category.CategoryEntity;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import cz.vut.iis26.eventsis.persistence.venue.VenueEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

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

    @Column(name = "category_id", nullable = false)
    private long categoryId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "category_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_event_category")
    )
    private CategoryEntity category;

    @Column(name = "venue_id", nullable = false)
    private long venueId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "venue_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_event_venue")
    )
    private VenueEntity venue;

    @Column(name = "organizer_id", nullable = false)
    private UUID organizerId; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "organizer_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_event_organizer")
    )
    private UserEntity organizer;

    @Column(name = "reviewed_by_id")
    private UUID reviewedById; // FK

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "reviewed_by_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_event_reviewed_by")
    )
    private UserEntity reviewedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalStatus status;

    private String rejectionReason;

    @OneToMany(
        mappedBy = "event",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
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
        this.status = ApprovalStatus.PENDING;
        this.fees = new ArrayList<>();
        fees.forEach(this::addFee);
    }

    void addFee(EventFeeEntity fee) {
        this.fees.add(fee);
        fee.assignToEvent(this);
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

    void requestApproval() {
        this.status = ApprovalStatus.PENDING;
        this.rejectionReason = null;
        this.reviewedById = null;
    }

    void patch(
        String title,
        String description,
        Instant startsAt,
        Instant endsAt,
        Integer capacity,
        boolean removeCapacity,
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

        if (removeCapacity) {
            this.capacity = null;
        } else if (capacity != null) {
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
            fees.forEach(this::addFee);
        }

        if (categoryId != null) {
            this.categoryId = categoryId;
        }

        if (venueId != null) {
            this.venueId = venueId;
        }
    }
}
