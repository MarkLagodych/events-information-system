package cz.vut.iis26.eventsis.persistence.category;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaCategoryRepository extends JpaRepository<CategoryEntity, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM CategoryEntity c WHERE c.id = :id")
    Optional<CategoryEntity> findByIdForUpdate(@Param("id") Long id);

    Optional<CategoryEntity> findByIdAndProposedById(Long id, UUID proposedById);

    List<CategoryEntity> findByProposedById(UUID proposedById);

    List<CategoryEntity> findByStatus(ApprovalStatus status);

    List<CategoryEntity> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status
    );

    boolean existsByParentId(Long parentId);
}
