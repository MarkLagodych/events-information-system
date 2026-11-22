package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Entity
@Getter
@NoArgsConstructor
public class VenueEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String address;

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalStatus status;

    private String rejectionReason;

    @Column(name = "proposed_by_id", nullable = false)
    private UUID proposedById; // FK

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "proposed_by_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_venue_proposed_by")
    )
    private UserEntity proposedBy;

    @Column(name = "reviewed_by_id")
    private UUID reviewedById; // FK

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "reviewed_by_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_venue_reviewed_by")
    )
    private UserEntity reviewedBy;

    public VenueEntity(
        String name,
        String address,
        String description,
        UUID proposedById,
        ApprovalStatus status,
        String rejectionReason,
        UUID reviewedById
    ) {
        this.name = name;
        this.address = address;
        this.description = description;
        this.proposedById = proposedById;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.reviewedById = reviewedById;
    }

    VenueEntity(
        String name,
        String address,
        String description,
        ApprovalStatus status,
        UUID proposedById
    ) {
        this.name = name;
        this.address = address;
        this.description = description;
        this.proposedById = proposedById;
        this.status = status;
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
        String name,
        String address,
        String description,
        ApprovalStatus status,
        String rejectionReason
    ) {
        if (name != null) {
            this.name = name;
        }

        if (address != null) {
            this.address = address;
        }

        if (description != null) {
            this.description = description;
        }

        if (status != null) {
            this.status = status;
        }

        if (rejectionReason != null) {
            this.rejectionReason = rejectionReason;
        }
    }

}
