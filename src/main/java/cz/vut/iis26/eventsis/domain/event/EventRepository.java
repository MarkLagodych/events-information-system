package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRepository {

    List<GetApprovedEventModel> findAllApproved();

    List<GetEventModel> findAll();

    List<GetEventModel> findAllByProposedById(UUID proposedById);

    List<GetEventModel> findAllByStatus(ApprovalStatus status);

    List<GetEventModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status);

    Optional<?> findById(Long id);

    Optional<GetApprovedEventModel> findApprovedById(Long id);

    CreatedEventModel save(CreateEventRepositoryArgs args);

    void approve();

    void reject();

    void patch();

    void removeById(Long id);
}
