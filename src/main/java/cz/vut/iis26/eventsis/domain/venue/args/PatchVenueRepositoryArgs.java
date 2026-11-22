package cz.vut.iis26.eventsis.domain.venue.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchVenueRepositoryArgs {

    private final Long id; // PK
    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status;
    private final String rejectionReason;
}
