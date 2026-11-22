package cz.vut.iis26.eventsis.http.event_registration.dto.request;

import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateEventRegistrationRequestDto {

    @Positive
    private final Long eventFeeId; // FK
}
