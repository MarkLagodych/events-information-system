package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchedEventModel {

    private final Long id; // PK
    private final String title;
    private final String description;
    private final Instant startsAt;
    private final Instant endsAt;
    private final Integer capacity;
    private final boolean advancePaymentRequired;
    private final ApprovalStatus status;
    private final String rejectionReason;
    private final List<PatchedEventFeeModel> fees; // JPA
    private final UUID organizerId; // FK
    private final Long categoryId; // FK
    private final Long venueId; // FK
    private final UUID reviewedById; // FK
}
