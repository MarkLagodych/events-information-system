package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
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

    @Column(nullable = false)
    private UUID proposedById; // FK

    @Column(nullable = false)
    private ApprovalStatus status;

    private String rejectionReason;

    private UUID reviewedById; // FK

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
