package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaCategoryRepository extends JpaRepository<CategoryEntity, Long> {
    Optional<CategoryEntity> findByIdAndProposedById(Long id, UUID proposedById);

    List<CategoryEntity> findByProposedById(UUID proposedById);

    List<CategoryEntity> findByStatus(ApprovalStatus status);

    List<CategoryEntity> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status
    );
}
