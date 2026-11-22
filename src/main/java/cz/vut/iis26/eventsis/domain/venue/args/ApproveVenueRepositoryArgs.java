package cz.vut.iis26.eventsis.domain.venue.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class ApproveVenueRepositoryArgs {

    private final Long id; // PK
    private final ApprovalStatus status = ApprovalStatus.APPROVED;
    private final UUID reviewedById; // FK
}
