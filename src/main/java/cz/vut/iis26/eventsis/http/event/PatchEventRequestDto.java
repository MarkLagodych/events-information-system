package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.annotations.AtLeastOneFieldNotNull;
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
    private final Integer capacity;
    private final boolean advancePaymentRequired;
    private final ApprovalStatus status;
    private final String rejectionReason;
    private final List<PatchEventFeeRequestDto> fees; // JPA
    private final Long categoryId; // FK
    private final Long venueId; // FK
}
