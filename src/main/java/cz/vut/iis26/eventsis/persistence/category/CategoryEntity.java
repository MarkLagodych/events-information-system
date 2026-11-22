package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.persistence.user.UserEntity;
import jakarta.persistence.*;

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
        foreignKey = @ForeignKey(name = "fk_category_proposed_by")
    )
    private UserEntity proposedBy;

    @Column(name = "reviewed_by_id")
    private UUID reviewedById; // FK

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "reviewed_by_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_category_reviewed_by")
    )
    private UserEntity reviewedBy;

    // Null if this is a root category
    @Column(name = "parent_id")
    private Long parentId; // FK

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "parent_id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(name = "fk_category_parent")
    )
    private CategoryEntity parent;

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

    void update(String name, Long parentId, boolean removeParent) {
        if (name != null) {
            this.name = name;
        }

        if (removeParent) {
            this.parentId = null;
        } else if (parentId != null) {
            this.parentId = parentId;
        }
    }
}
