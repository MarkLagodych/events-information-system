
package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.category.args.CreateCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import org.springframework.stereotype.Component;

@Component
public class PersistentCategoryMapper {

    public CategoryEntity toEntity(CategoryModel category) {
        return new CategoryEntity(
            category.getName(),
            category.getStatus(),
            category.getProposedById(),
            category.getParentId()
        );
    }

    public CategoryModel toDomain(CategoryEntity entity) {
        return new CategoryModel(
            entity.getId(),
            entity.getName(),
            entity.getStatus(),
            entity.getParentId(),
            entity.getProposedById(),
            entity.getRejectionReason(),
            entity.getReviewedById()
        );
    }

    public CategoryEntity toEntity(CreateCategoryRepositoryArgs args) {
        return new CategoryEntity(
            args.getName(),
            ApprovalStatus.PENDING,
            args.getProposedById(),
            args.getParentId()
        );
    }
}
