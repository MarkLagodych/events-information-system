package cz.vut.iis26.eventsis.persistence.category;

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
public class CategoryEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private ApprovalStatus status;

    private String rejectionReason;

    @Column(nullable = false)
    private UUID proposedById; // FK

    private UUID reviewedById; // FK

    /// Null if this is a root category
    private Long parentId; // FK

    CategoryEntity(
        String name,
        ApprovalStatus status,
        UUID proposedById,
        Long parentId
        ) {
        this.name = name;
        this.status = status;
        this.proposedById = proposedById;
        this.parentId = parentId;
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
}
