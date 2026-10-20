package cz.vut.iis26.eventsis.http.event_registration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateEventRegistrationRequestDto {

    @NotBlank
    @PositiveOrZero
    private final Long eventFeeId; // FK
}
