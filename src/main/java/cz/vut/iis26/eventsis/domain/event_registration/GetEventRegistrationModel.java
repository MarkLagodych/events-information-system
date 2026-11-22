package cz.vut.iis26.eventsis.domain.event_registration;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class GetEventRegistrationModel {

    private final Long id; // PK
    private final Instant registeredAt;
    private final Instant paymentConfirmedAt;
    private final Long eventFeeId; // FK
    private final Long eventId; // FK
    private final UUID userId; // FK
    private final String userLogin;
    private final String eventTitle;
    private final Instant startsAt;
    private final Instant endsAt;
    private final String venueName;
    private final String venueAddress;
}
