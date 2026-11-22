package cz.vut.iis26.eventsis.domain.venue.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateVenueRepositoryArgs {

    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status = ApprovalStatus.PENDING;
    private final UUID proposedById; // FK
}
