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
}
