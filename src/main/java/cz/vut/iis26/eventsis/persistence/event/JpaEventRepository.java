package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JpaEventRepository extends JpaRepository<EventEntity, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM EventEntity e WHERE e.id = :id")
    Optional<EventEntity> findByIdForUpdate(@Param("id") Long id);

    Page<EventEntity> findByStatus(ApprovalStatus status, Pageable pageable);

    Page<EventEntity> findByOrganizerId(UUID organizerId, Pageable pageable);

    Page<EventEntity> findByStatusAndCategoryIdIn(
        ApprovalStatus status, Collection<Long> categoryIds, Pageable pageable);

    Page<EventEntity> findByOrganizerIdAndStatus(
        UUID organizerId, ApprovalStatus status, Pageable pageable);

    boolean existsByVenueId(Long venueId);

    boolean existsByCategoryId(Long categoryId);
}
