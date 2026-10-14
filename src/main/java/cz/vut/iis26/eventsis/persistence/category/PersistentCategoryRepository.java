package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.category.Category;
import cz.vut.iis26.eventsis.domain.category.CategoryRepository;
import cz.vut.iis26.eventsis.domain.category.CreateCategoryArgs;
import java.util.Optional;

public class PersistentCategoryRepository implements CategoryRepository {
    private final PersistentCategoryMapper categoryMapper;
    private final JpaCategoryRepository categoryJpaRepository;

    public PersistentCategoryRepository(
            PersistentCategoryMapper categoryMapper, JpaCategoryRepository categoryJpaRepository) {
        this.categoryMapper = categoryMapper;
        this.categoryJpaRepository = categoryJpaRepository;
    }

    @Override
    public Optional<Category> findById(long id) {
        return categoryJpaRepository.findById(id).map(categoryMapper::toDomain);
    }

    @Override
    public Category save(CreateCategoryArgs args) {
        CategoryEntity savedEntity = categoryJpaRepository.save(categoryMapper.toEntity(args));
        return categoryMapper.toDomain(savedEntity);
    }
}
