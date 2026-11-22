package cz.vut.iis26.eventsis.domain.venue.mapper;

import cz.vut.iis26.eventsis.domain.venue.args.*;

import java.util.UUID;

public interface VenueDomainMapper {

    CreateVenueRepositoryArgs toCreateRepositoryArgs(
        UUID proposedById, CreateVenueArgs args);

    RejectVenueRepositoryArgs toRejectRepositoryArgs(
        RejectVenueArgs args, UUID reviewedById);

    PatchVenueRepositoryArgs toPatchRepositoryArgs(PatchVenueArgs args);
}
