package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.category.Category;
import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import org.springframework.stereotype.Component;

@Component
public class PersistentCategoryMapper {
    public CategoryEntity toEntity(Category category) {
        return new CategoryEntity(category.getName(), category.getParentId());
    }

    public Category toDomain(CategoryEntity entity) {
        return new Category(entity.getId(), entity.getName(), entity.getParentId());
    }

    public CategoryEntity toEntity(CreateCategoryArgs args) {
        return new CategoryEntity(args.getName(), args.getParentId());
    }
}
