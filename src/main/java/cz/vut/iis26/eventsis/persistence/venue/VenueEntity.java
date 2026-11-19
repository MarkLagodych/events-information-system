package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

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

    @Column(nullable = true)
    private String description;

    @Column(nullable = false)
    private UUID proposedById; // FK

    @Column(nullable = false)
    private ApprovalStatus status;

    @Column(nullable = true)
    private String rejectionReason;

    @Column(nullable = true)
    private UUID reviewedById; // FK

    public VenueEntity(
            String name,
            String address,
            String description,
            UUID proposedById,
            ApprovalStatus status,
            String rejectionReason,
            UUID reviewedById) {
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
            UUID proposedById) {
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
            String rejectionReason) {
        this.name = name;
        this.address = address;
        this.description = description;
        this.status = status;
        this.rejectionReason = rejectionReason;
    }
}
