package cz.vut.iis26.eventsis.persistence.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import java.time.Instant;

import cz.vut.iis26.eventsis.persistence.event.EventEntity;
import org.springframework.stereotype.Component;

@Component
public class PersistentEventRegistrationMapper {

    public GetEventRegistrationModel toDomain(
        EventRegistrationEntity entity
    ) {
        EventEntity event = entity.getEvent();

        return new GetEventRegistrationModel(
            entity.getId(),
            entity.getRegisteredAt(),
            entity.getPaymentConfirmedAt(),
            entity.getEventFeeId(),
            entity.getEventId(),
            entity.getUserId(),
            entity.getUser().getLogin(),
            event.getTitle(),
            event.getStartsAt(),
            event.getEndsAt(),
            event.getVenue().getName(),
            event.getVenue().getAddress()
        );
    }

    public CreatedEventRegistrationModel toDomainCreated(EventRegistrationEntity entity) {
        return new CreatedEventRegistrationModel(
                entity.getId(),
                entity.getRegisteredAt(),
                entity.getPaymentConfirmedAt(),
                entity.getEventFeeId(),
                entity.getEventId(),
                entity.getUserId());
    }

    public EventRegistrationEntity toEntity(
            CreateEventRegistrationRepositoryArgs args, Instant registeredAt) {
        return new EventRegistrationEntity(
                registeredAt, null, args.getUserId(), args.getEventId(), args.getEventFeeId());
    }
}
