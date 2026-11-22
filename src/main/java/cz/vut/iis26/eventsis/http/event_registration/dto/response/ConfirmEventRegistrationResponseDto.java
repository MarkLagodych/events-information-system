package cz.vut.iis26.eventsis.http.event_registration.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@AllArgsConstructor
@JsonPropertyOrder(value = {
    "id", // PK
    "registeredAt",
    "paymentConfirmedAt",
    "eventFeeId", // FK
    "eventId", // FK
    "userId" // FK
})
public class ConfirmEventRegistrationResponseDto {

    private final Long id; // PK
    private final Instant registeredAt;
    private final Instant paymentConfirmedAt;
    private final Long eventFeeId; // FK
    private final Long eventId; // FK
    private final UUID userId; // FK
}
