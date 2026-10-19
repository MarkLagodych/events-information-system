package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRepository {

    List<ApprovedEventModel> findAllApproved();

    List<?> findAll();

    List<?> findAllByProposedById(UUID proposedById);

    List<?> findAllByStatus(ApprovalStatus status);

    List<?> findAllByProposedByIdAndStatus(UUID proposedById, ApprovalStatus status);

    Optional<?> findById(Long id);

    Optional<ApprovedEventModel> findApprovedById(Long id);

    CreatedEventModel save(CreateEventRepositoryArgs args);

    void approve();

    void reject();

    void patch();

    void removeById(Long id);
}
