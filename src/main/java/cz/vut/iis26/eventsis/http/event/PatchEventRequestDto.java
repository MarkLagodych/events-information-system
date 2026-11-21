package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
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
    "advancePaymentRequired",
    "status",
    "rejectionReason",
    "fees",
    "categoryId",
    "venueId"
})
public class PatchEventRequestDto {

    private final String title;
    private final String description;
    private final Instant startsAt;
    private final Instant endsAt;

    @Positive
    private final Integer capacity;

    private final Boolean advancePaymentRequired;
    private final ApprovalStatus status;
    private final String rejectionReason;

    @Valid
    private final List<@NotNull @Valid PatchEventFeeRequestDto> fees; // JPA

    @Positive
    private final Long categoryId; // FK

    @Positive
    private final Long venueId; // FK
}
