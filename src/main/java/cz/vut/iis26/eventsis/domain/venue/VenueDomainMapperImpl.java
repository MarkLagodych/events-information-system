package cz.vut.iis26.eventsis.domain.venue;

import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class VenueDomainMapperImpl implements VenueDomainMapper {

    @Override
    public CreateVenueRepositoryArgs toCreateRepositoryArgs(
        UUID proposedById,
        CreateVenueArgs args
    ) {
        return new CreateVenueRepositoryArgs(
            args.getAddress(),
            args.getName(),
            args.getDescription(),
            proposedById
        );
    }

    @Override
    public ApproveVenueRepositoryArgs toApproveRepositoryArgs(
        Long id,
        UUID reviewedById
    ) {
        return new ApproveVenueRepositoryArgs(id, reviewedById);
    }

    @Override
    public RejectVenueRepositoryArgs toRejectRepositoryArgs(
        RejectVenueArgs args,
        UUID reviewedById
    ) {
        return new RejectVenueRepositoryArgs(
            args.getId(),
            args.getRejectionReason(),
            reviewedById
        );
    }

    @Override
    public PatchVenueRepositoryArgs toPatchRepositoryArgs(PatchVenueArgs args) {
        return new PatchVenueRepositoryArgs(
            args.getId(),
            args.getName(),
            args.getAddress(),
            args.getDescription(),
            args.getStatus(),
            args.getRejectionReason()
        );
    }
}
