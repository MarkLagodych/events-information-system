package cz.vut.iis26.eventsis.domain.venue;

import java.util.UUID;

public interface VenueDomainMapper {

    CreateVenueRepositoryArgs toCreateRepositoryArgs(
        UUID proposedById, CreateVenueArgs args);

    ApproveVenueRepositoryArgs toApproveRepositoryArgs(Long id, UUID reviewedById);

    RejectVenueRepositoryArgs toRejectRepositoryArgs(
        RejectVenueArgs args, UUID reviewedById);

    PatchVenueRepositoryArgs toPatchRepositoryArgs(PatchVenueArgs args);
}
