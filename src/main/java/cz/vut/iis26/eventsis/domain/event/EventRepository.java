package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.event.args.ApproveEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.RejectEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public interface EventRepository {

    Page<ApprovedEventModel> findAllApproved(Pageable pageable);

    Page<GetEventModel> findAll(Pageable pageable);

    Page<GetEventModel> findAllByProposedById(UUID proposedById, Pageable pageable);

    Page<GetEventModel> findAllByStatus(ApprovalStatus status, Pageable pageable);

    Page<ApprovedEventModel> findAllApprovedByCategoryIds(
        Set<Long> categoryIds, Pageable pageable);

    Page<GetEventModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status, Pageable pageable);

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
