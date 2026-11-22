package cz.vut.iis26.eventsis.http.venue.dto.request;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.constraints.Null;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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

    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Venue name cannot be blank."
    )
    @Size(max = 255)
    private final String name;

    @Pattern(
        regexp = "(?s).*\\S.*",
        message = "Venue address cannot be blank."
    )
    @Size(max = 255)
    private final String address;

    @Size(max = 255)
    private final String description;

    @Null(message = "Use the approval endpoint to change venue status.")
    private final ApprovalStatus status;

    @Null(message = "Use the rejection endpoint to set a rejection reason.")
    private final String rejectionReason;
}
