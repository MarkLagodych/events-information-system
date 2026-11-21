package cz.vut.iis26.eventsis.http.event;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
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

    @NotNull
    private final Instant startsAt;

    @NotNull
    private final Instant endsAt;

    @Positive
    private final Integer capacity;
    private final boolean advancePaymentRequired;

    @Valid
    private final List<@NotNull @Valid CreateEventFeeRequestDto> fees; // JPA

    @NotNull
    @PositiveOrZero
    private final Long categoryId; // FK

    @NotNull
    @PositiveOrZero
    private final Long venueId; // FK
}
