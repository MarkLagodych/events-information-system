package cz.vut.iis26.eventsis.persistence.venue;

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
public interface JpaVenueRepository extends JpaRepository<VenueEntity, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM VenueEntity v WHERE v.id = :id")
    Optional<VenueEntity> findByIdForUpdate(@Param("id") Long id);

    List<VenueEntity> findByStatus(ApprovalStatus status);

    List<VenueEntity> findByProposedById(UUID proposedById);

    List<VenueEntity> findByProposedByIdAndStatus(UUID proposedById, ApprovalStatus status);
}
