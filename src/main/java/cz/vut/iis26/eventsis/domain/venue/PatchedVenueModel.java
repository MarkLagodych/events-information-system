package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchedVenueModel {

    private final Long id; // PK
    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status;
    private final String rejectionReason;
    private final UUID proposedById; // FK
    private final UUID reviewedById; // FK
}
