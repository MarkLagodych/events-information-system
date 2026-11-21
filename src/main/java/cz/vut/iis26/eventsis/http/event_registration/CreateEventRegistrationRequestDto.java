package cz.vut.iis26.eventsis.http.event_registration;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateEventRegistrationRequestDto {

    @NotNull
    @Positive
    private final Long eventFeeId; // FK
}
