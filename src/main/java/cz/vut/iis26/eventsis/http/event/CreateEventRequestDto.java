package cz.vut.iis26.eventsis.http.event;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@AllArgsConstructor
public class CreateEventRequestDto {

    @NotEmpty
    private final String title;

    private final String description;
    private final Instant startsAt;
    private final Instant endsAt;
    private final Integer capacity;
    private final boolean advancePaymentRequired;
    private final List<CreateEventFeeRequestDto> fees; // JPA

    @NotNull
    @PositiveOrZero
    private final Long categoryId; // FK

    @NotNull
    @PositiveOrZero
    private final Long venueId; // FK
}
