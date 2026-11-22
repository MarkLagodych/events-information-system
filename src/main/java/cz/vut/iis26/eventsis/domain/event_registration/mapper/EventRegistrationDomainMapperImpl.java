package cz.vut.iis26.eventsis.domain.event_registration.mapper;

import cz.vut.iis26.eventsis.domain.event_registration.ConfirmEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class EventRegistrationDomainMapperImpl
    implements EventRegistrationDomainMapper {

    @Override
    public CreateEventRegistrationRepositoryArgs toCreateRepositoryArgs(
        CreateEventRegistrationArgs args,
        UUID userId
    ) {
        return new CreateEventRegistrationRepositoryArgs(
            args.getEventFeeId(),
            args.getEventId(),
            userId
        );
    }

    @Override
    public ConfirmEventRegistrationModel toConfirmModel(
        GetEventRegistrationModel model
    ) {
        return new ConfirmEventRegistrationModel(
            model.getId(),
            model.getRegisteredAt(),
            model.getPaymentConfirmedAt(),
            model.getEventFeeId(),
            model.getEventId(),
            model.getUserId()
        );
    }
}
