package cz.vut.iis26.eventsis.domain.category;

import cz.vut.iis26.eventsis.domain.category.args.CreateCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.PatchCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.RejectCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.category.args.UpdateCategoryRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository {

    CategoryModel save(CreateCategoryRepositoryArgs args);

    CategoryModel patch(PatchCategoryRepositoryArgs args);

    Optional<CategoryModel> findById(Long id);

    Optional<CategoryModel> findByIdForUpdate(Long id);

    Optional<CategoryModel> findByIdAndAuthorId(
        Long id, UUID authorId);

    List<CategoryModel> findAll();

    List<CategoryModel> findAllByStatus(ApprovalStatus status);

    List<CategoryModel> findAllByProposedById(UUID proposedById);

    List<CategoryModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status);

    List<CategoryModel> findAllApproved();

    void reject(RejectCategoryRepositoryArgs args);

    CategoryModel update(UpdateCategoryRepositoryArgs args);

    void removeById(Long id);

    boolean existsByParentId(Long id);
}
