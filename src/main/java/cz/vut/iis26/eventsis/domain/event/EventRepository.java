package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.event.args.ApproveEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.RejectEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public interface EventRepository {

    List<ApprovedEventModel> findAllApproved();

    List<GetEventModel> findAll();

    List<GetEventModel> findAllByProposedById(UUID proposedById);

    List<GetEventModel> findAllByStatus(ApprovalStatus status);

    List<ApprovedEventModel> findAllApprovedByCategoryIds(
        Set<Long> categoryIds);

    List<GetEventModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status);

    Optional<GetEventModel> findById(Long id);

    Optional<GetEventModel> findByIdForUpdate(Long id);

    Optional<ApprovedEventModel> findApprovedById(Long id);

    CreatedEventModel save(CreateEventRepositoryArgs args);

    ApprovedEventModel approve(ApproveEventRepositoryArgs args);

    void reject(RejectEventRepositoryArgs args);

    PatchedEventModel patch(PatchEventRepositoryArgs args);

    void removeById(Long id);

    boolean existsById(Long id);

    boolean existsByVenueId(Long venueId);

    boolean existsByCategoryId(Long categoryId);

    boolean existsFeeById(Long eventId, Long feeId);
}
