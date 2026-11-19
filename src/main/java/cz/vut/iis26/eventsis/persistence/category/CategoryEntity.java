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

    /// Null if this is a root category
    @Column(nullable = true)
    private Long parentId;

    @Column(nullable = false)
    private UUID proposedById; // FK

    @Column(nullable = false)
    private UUID authorId; // FK

    @Column(nullable = false)
    private ApprovalStatus status;

    @Column(nullable = true)
    private String rejectionReason;

    @Column(nullable = true)
    private UUID reviewedById; // FK

    CategoryEntity(String name, Long parentId, ApprovalStatus status, UUID proposedById) {
        this.name = name;
        this.parentId = parentId;
        this.status = status;
        this.proposedById = proposedById;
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
