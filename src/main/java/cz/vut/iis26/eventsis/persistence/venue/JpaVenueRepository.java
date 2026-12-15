package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface JpaVenueRepository extends JpaRepository<VenueEntity, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM VenueEntity v WHERE v.id = :id")
    Optional<VenueEntity> findByIdForUpdate(@Param("id") Long id);

    Page<VenueEntity> findByStatus(ApprovalStatus status, Pageable pageable);

    Page<VenueEntity> findByProposedById(UUID proposedById, Pageable pageable);

    Page<VenueEntity> findByProposedByIdAndStatus(UUID proposedById, ApprovalStatus status, Pageable pageable);
}
