package cz.vut.iis26.eventsis.domain.venue.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class RejectVenueRepositoryArgs {

    private final Long id; // PK
    private final String rejectionReason;
    private final UUID reviewedById; // FK
}
