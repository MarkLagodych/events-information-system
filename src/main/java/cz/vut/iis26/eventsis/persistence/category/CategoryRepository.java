package cz.vut.iis26.eventsis.persistence.category;

public class CategoryRepository {
    private final CategoryMapper categoryMapper;

    public CategoryRepository(CategoryMapper categoryMapper) {
        this.categoryMapper = categoryMapper;
    }
}
