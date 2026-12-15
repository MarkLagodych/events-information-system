package cz.vut.iis26.eventsis.domain.event_registration;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PendingPaymentModel(
    Long id,
    UUID userId,
    String userLogin,
    Long eventId,
    String eventTitle,
    Instant startsAt,
    String ticketName,
    BigDecimal amount
) {}
