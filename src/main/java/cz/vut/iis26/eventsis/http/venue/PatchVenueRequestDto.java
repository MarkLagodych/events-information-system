package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Null;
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

    @NotBlank
    @Size(max = 255)
    private final String name;

    @NotBlank
    @Size(max = 255)
    private final String address;

    @Size(max = 255)
    private final String description;

    @Null(message = "Use the approval endpoint to change venue status.")
    private final ApprovalStatus status;

    @Null(message = "Use the rejection endpoint to set a rejection reason.")
    private final String rejectionReason;
}
