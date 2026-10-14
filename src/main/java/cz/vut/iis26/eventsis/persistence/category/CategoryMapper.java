package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
    public static CategoryEntity toEntity(Category category) {
        return new CategoryEntity(category.getId(), category.getName(), category.getParentId());
    }

    public static Category toDomain(CategoryEntity entity) {
        return new Category(entity.getId(), entity.getName(), entity.getParentId());
    }
}
