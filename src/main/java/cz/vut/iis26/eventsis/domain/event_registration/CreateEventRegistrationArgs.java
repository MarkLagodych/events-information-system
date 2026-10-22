package cz.vut.iis26.eventsis.domain.event_registration;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateEventRegistrationArgs {

    private final Long eventId; // FK
    private final Long eventFeeId; // FK
}
