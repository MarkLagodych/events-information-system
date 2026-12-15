package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.venue.args.ApproveVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.PatchVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.RejectVenueRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VenueRepository {

    Page<ApprovedVenueModel> findAllApproved(Pageable pageable);

    Page<VenueModel> findAll(Pageable pageable);

    Page<VenueModel> findAllByProposedById(UUID proposedById, Pageable pageable);

    Page<VenueModel> findAllByStatus(ApprovalStatus status, Pageable pageable);

    Page<VenueModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status, Pageable pageable);

    Optional<VenueModel> findById(Long id);

    Optional<VenueModel> findByIdForUpdate(Long id);

    Optional<ApprovedVenueModel> findApprovedById(Long id);

    CreatedVenueModel save(CreateVenueRepositoryArgs args);

    ApprovedVenueModel approve(ApproveVenueRepositoryArgs args);

    void reject(RejectVenueRepositoryArgs args);

    PatchedVenueModel patch(PatchVenueRepositoryArgs args);

    void removeById(Long id);
}
