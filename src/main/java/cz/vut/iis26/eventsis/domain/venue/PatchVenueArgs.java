package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchVenueArgs {

    private final Long id; // FK
    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status;
    private final String rejectionReason;
}
