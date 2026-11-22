package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.Collection;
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
public interface JpaEventRepository extends JpaRepository<EventEntity, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM EventEntity e WHERE e.id = :id")
    Optional<EventEntity> findByIdForUpdate(@Param("id") Long id);

    List<EventEntity> findByStatus(ApprovalStatus status);

    List<EventEntity> findByOrganizerId(UUID organizerId);

    List<EventEntity> findByStatusAndCategoryIdIn(
        ApprovalStatus status, Collection<Long> categoryIds);

    List<EventEntity> findByOrganizerIdAndStatus(
        UUID organizerId, ApprovalStatus status);

    boolean existsByVenueId(Long venueId);

    boolean existsByCategoryId(Long categoryId);
}
