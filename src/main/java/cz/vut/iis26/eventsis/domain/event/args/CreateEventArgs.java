package cz.vut.iis26.eventsis.domain.event.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@AllArgsConstructor
public class CreateEventArgs {

    private final String title;
    private final String description;
    private final Instant startsAt;
    private final Instant endsAt;
    private final Integer capacity;
    private final boolean advancePaymentRequired;
    private final List<CreateEventFeeArgs> fees; // JPA
    private final Long categoryId; // FK
    private final Long venueId; // FK
}
