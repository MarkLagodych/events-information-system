package cz.vut.iis26.eventsis.domain.venue;

import java.util.UUID;

public interface VenueDomainMapper {

    CreateVenueRepositoryArgs toCreateRepositoryArgs(
        UUID proposedById, CreateVenueArgs args);

    PatchVenueRepositoryArgs toPatchRepositoryArgs(PatchVenueArgs args);
}
