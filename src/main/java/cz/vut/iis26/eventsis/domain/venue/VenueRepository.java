package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.venue.args.ApproveVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.PatchVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.RejectVenueRepositoryArgs;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VenueRepository {

    List<ApprovedVenueModel> findAllApproved();

    List<VenueModel> findAll();

    List<VenueModel> findAllByProposedById(UUID proposedById);

    List<VenueModel> findAllByStatus(ApprovalStatus status);

    List<VenueModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status);

    Optional<VenueModel> findById(Long id);

    Optional<VenueModel> findByIdForUpdate(Long id);

    Optional<ApprovedVenueModel> findApprovedById(Long id);

    CreatedVenueModel save(CreateVenueRepositoryArgs args);

    ApprovedVenueModel approve(ApproveVenueRepositoryArgs args);

    void reject(RejectVenueRepositoryArgs args);

    PatchedVenueModel patch(PatchVenueRepositoryArgs args);

    void removeById(Long id);
}
