package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaEventRepository extends JpaRepository<EventEntity, Long> {
    List<EventEntity> findByStatus(ApprovalStatus status);

    List<EventEntity> findByProposedById(UUID proposedById);

    List<EventEntity> findByProposedByIdAndStatus(UUID proposedById, ApprovalStatus status);
}
