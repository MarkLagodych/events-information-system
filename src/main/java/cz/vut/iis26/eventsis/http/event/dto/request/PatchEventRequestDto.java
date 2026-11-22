package cz.vut.iis26.eventsis.http.event.dto.request;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@AllArgsConstructor
@AtLeastOneFieldNotNull(fields = {
    "title",
    "description",
    "startsAt",
    "endsAt",
    "capacity",
    "removeCapacity",
    "advancePaymentRequired",
    "status",
    "rejectionReason",
    "fees",
    "categoryId",
    "venueId"
})
public class PatchEventRequestDto {

    @Pattern(
        regexp = ".*\\S.*",
        message = "Event title cannot be blank."
    )
    @Size(max = 255)
    private final String title;

    @Size(max = 255)
    private final String description;

    private final Instant startsAt;
    private final Instant endsAt;

    @Positive
    private final Integer capacity;

    @AssertTrue(message = "removeCapacity must be true when provided.")
    private final Boolean removeCapacity;

    private final Boolean advancePaymentRequired;

    @Null(message = "Use the approval endpoint to change event status.")
    private final ApprovalStatus status;

    @Null(message = "Use the rejection endpoint to set a rejection reason.")
    private final String rejectionReason;

    @Valid
    private final List<@NotNull @Valid PatchEventFeeRequestDto> fees;

    @Positive
    private final Long categoryId; // FK

    @Positive
    private final Long venueId; // FK
}
