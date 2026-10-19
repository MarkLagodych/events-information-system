package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@AtLeastOneFieldNotNull(fields = {
    "name",
    "address",
    "description",
    "status",
    "rejectionReason"
})
public class PatchVenueRequestDto {

    private final String name;
    private final String address;
    private final String description;
    private final ApprovalStatus status;
    private final String rejectionReason;
}
