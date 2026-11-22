package cz.vut.iis26.eventsis.domain.event_registration.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateEventRegistrationRepositoryArgs {

    private final Long eventFeeId; // FK
    private final Long eventId; // FK
    private final UUID userId; // FK
}
