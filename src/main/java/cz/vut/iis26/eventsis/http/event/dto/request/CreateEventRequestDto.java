package cz.vut.iis26.eventsis.http.event.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@AllArgsConstructor
public class CreateEventRequestDto {

    @NotBlank
    @Size(max = 255)
    private final String title;

    @Size(max = 255)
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
    @Positive
    private final Long categoryId; // FK

    @NotNull
    @Positive
    private final Long venueId; // FK
}
