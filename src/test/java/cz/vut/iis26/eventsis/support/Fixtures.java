package cz.vut.iis26.eventsis.support;

import cz.vut.iis26.eventsis.domain.event.GetEventFeeModel;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.user.UserModel;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

public final class Fixtures {
    public static final UUID OWNER = UUID.fromString("00000000-0000-0000-0000-000000000101");
    public static final UUID OTHER = UUID.fromString("00000000-0000-0000-0000-000000000102");
    public static final UUID ADMIN = UUID.fromString("00000000-0000-0000-0000-000000000103");
    public static final Instant FUTURE = Instant.now().plus(30, ChronoUnit.DAYS);
    public static final Instant PAST = Instant.now().minus(30, ChronoUnit.DAYS);

    private Fixtures() {}

    public static GetEventModel event(ApprovalStatus status, Instant startsAt, Instant endsAt,
                                      Integer capacity, List<GetEventFeeModel> fees,
                                      boolean advancePaymentRequired) {
        return new GetEventModel(1L, "Event", "Description", startsAt, endsAt, capacity,
            advancePaymentRequired, status, null, fees, OWNER, 3L, 4L, null);
    }

    public static GetEventModel upcoming(ApprovalStatus status) {
        return event(status, FUTURE, FUTURE.plus(2, ChronoUnit.HOURS), 10, List.of(), false);
    }

    public static GetEventRegistrationModel registration(UUID user, Long eventFeeId, Instant confirmed) {
        return new GetEventRegistrationModel(10L, PAST, confirmed, eventFeeId, 1L, user,
            "tester", "Event", FUTURE, FUTURE.plus(2, ChronoUnit.HOURS), "Venue", "Address");
    }

    public static GetEventFeeModel fee(long id) {
        return new GetEventFeeModel(id, "Regular", new BigDecimal("10.00"));
    }

    public static UserModel user(UUID id, UserRole role, boolean active) {
        return new UserModel(id, "testuser", "user@example.test", role, active);
    }
}
