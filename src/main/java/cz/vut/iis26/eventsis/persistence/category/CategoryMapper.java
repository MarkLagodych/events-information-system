package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.Category;
import java.util.HashMap;
import java.util.Map;

public class CategoryMapper {
    public static CategoryEntity toEntity(Category category) {
        return new CategoryEntity(category.getId(), category.getName(), category.getParentId());
    }

    public static Map<Long, Category> toDomainTree(Iterable<CategoryEntity> entities) {
        Map<Long, Category> categories = new HashMap<>();

        for (CategoryEntity entity : entities) {
            categories.put(
                    entity.getId(),
                    new Category(entity.getId(), entity.getName(), entity.getParentId()));
        }

        for (Category category : categories.values()) {
            if (category.getParentId() != null) {
                Category parent = categories.get(category.getParentId());
                if (parent != null) {
                    parent.getChildren().add(category.getId());
                }
            }
        }

        return categories;
    }
}
