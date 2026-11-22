package cz.vut.iis26.eventsis.domain.event.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@AllArgsConstructor
public class PatchEventArgs {

    private final Long id; // PK
    private final String title;
    private final String description;
    private final Instant startsAt;
    private final Instant endsAt;
    private final Integer capacity;
    private final Boolean removeCapacity;
    private final Boolean advancePaymentRequired;
    private final ApprovalStatus status;
    private final String rejectionReason;
    private final List<PatchEventFeeArgs> fees; // JPA
    private final Long categoryId; // FK
    private final Long venueId; // FK
}
