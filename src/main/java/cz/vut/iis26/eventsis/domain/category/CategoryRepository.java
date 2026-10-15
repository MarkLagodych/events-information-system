package cz.vut.iis26.eventsis.domain.category;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository {

    CategoryModel save(CreateCategoryRepositoryArgs args);

    CategoryModel patch(PatchCategoryRepositoryArgs args);

    Optional<CategoryModel> findById(Long id);

    Optional<CategoryModel> findByIdAndAuthorId(Long id, UUID authorId);

    List<CategoryModel> findAll();

    List<CategoryModel> findAllByAuthorId(UUID authorId);

    List<CategoryModel> findAllByStatus(ApprovalStatus status);

    List<CategoryModel> findAllApproved();

    void reject(RejectCategoryRepositoryArgs args);
}
