package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaVenueRepository extends JpaRepository<VenueEntity, Long> {
    List<VenueEntity> findByStatus(ApprovalStatus status);

    List<VenueEntity> findByProposedById(UUID proposedById);

    List<VenueEntity> findByProposedByIdAndStatus(UUID proposedById, ApprovalStatus status);
}
