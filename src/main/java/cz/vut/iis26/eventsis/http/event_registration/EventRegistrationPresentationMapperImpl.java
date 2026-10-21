package cz.vut.iis26.eventsis.http.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import org.springframework.stereotype.Component;

@Component
public class EventRegistrationPresentationMapperImpl
    implements EventRegistrationPresentationMapper {

    @Override
    public CreatedEventRegistrationResponseDto toCreateResponse(
        CreatedEventRegistrationModel model
    ) {
        return new CreatedEventRegistrationResponseDto(
            model.getId(),
            model.getRegisteredAt(),
            model.getPaymentConfirmedAt(),
            model.getEventFeeId(),
            model.getEventId(),
            model.getUserId()
        );
    }
}
