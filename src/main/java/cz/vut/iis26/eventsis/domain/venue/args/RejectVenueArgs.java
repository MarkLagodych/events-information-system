package cz.vut.iis26.eventsis.domain.venue.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectVenueArgs {

    private final Long id; // PK
    private final String rejectionReason;
}
