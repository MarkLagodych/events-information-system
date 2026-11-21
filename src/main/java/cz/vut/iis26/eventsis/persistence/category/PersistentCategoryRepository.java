package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.category.CategoryRepository;
import cz.vut.iis26.eventsis.domain.category.CreateCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.category.PatchCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.category.RejectCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class PersistentCategoryRepository implements CategoryRepository {
    private final PersistentCategoryMapper categoryMapper;
    private final JpaCategoryRepository categoryJpaRepository;

    public PersistentCategoryRepository(
            PersistentCategoryMapper categoryMapper, JpaCategoryRepository categoryJpaRepository) {
        this.categoryMapper = categoryMapper;
        this.categoryJpaRepository = categoryJpaRepository;
    }

    @Override
    public CategoryModel save(CreateCategoryRepositoryArgs args) {
        CategoryEntity savedEntity = categoryJpaRepository.save(categoryMapper.toEntity(args));
        return categoryMapper.toDomain(savedEntity);
    }

    @Override
    public CategoryModel patch(PatchCategoryRepositoryArgs args) {
        Optional<CategoryEntity> storedEntity = categoryJpaRepository.findById(args.getId());
        if (storedEntity.isEmpty()) {
            throw new RuntimeException("Category not found");
        }

        CategoryEntity entity = storedEntity.get();
        entity.review(args.getStatus(), args.getReviewedById());

        CategoryEntity updatedEntity = categoryJpaRepository.save(entity);
        return categoryMapper.toDomain(updatedEntity);
    }

    @Override
    public void reject(RejectCategoryRepositoryArgs args) {
        Optional<CategoryEntity> storedEntity = categoryJpaRepository.findById(args.getId());
        if (storedEntity.isEmpty()) {
            throw new RuntimeException("Category not found");
        }

        CategoryEntity entity = storedEntity.get();
        entity.reject(args.getRejectionReason(), args.getReviewedById());

        categoryJpaRepository.save(entity);
    }

    @Override
    public List<CategoryModel> findAll() {
        return categoryJpaRepository.findAll().stream().map(categoryMapper::toDomain).toList();
    }

    @Override
    public Optional<CategoryModel> findById(Long id) {
        return categoryJpaRepository.findById(id).map(categoryMapper::toDomain);
    }

    @Override
    public Optional<CategoryModel> findByIdAndAuthorId(Long id, UUID authorId) {
        return categoryJpaRepository
                .findByIdAndProposedById(id, authorId)
                .map(categoryMapper::toDomain);
    }

    @Override
    public List<CategoryModel> findAllByStatus(ApprovalStatus status) {
        return categoryJpaRepository.findByStatus(status).stream()
                .map(categoryMapper::toDomain)
                .toList();
    }

    @Override
    public List<CategoryModel> findAllByProposedById(UUID proposedById) {
        return categoryJpaRepository
            .findByProposedById(proposedById)
            .stream()
            .map(categoryMapper::toDomain)
            .toList();
    }

    @Override
    public List<CategoryModel> findAllByProposedByIdAndStatus(
        UUID proposedById,
        ApprovalStatus status
    ) {
        return categoryJpaRepository
            .findAllByProposedByIdAndStatus(proposedById, status)
            .stream()
            .map(categoryMapper::toDomain)
            .toList();
    }

    @Override
    public List<CategoryModel> findAllApproved() {
        return findAllByStatus(ApprovalStatus.APPROVED);
    }
}
