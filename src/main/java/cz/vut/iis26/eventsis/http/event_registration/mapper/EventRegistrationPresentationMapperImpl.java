package cz.vut.iis26.eventsis.http.event_registration.mapper;

import cz.vut.iis26.eventsis.domain.event_registration.ConfirmEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.ConfirmEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.CreatedEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.GetEventRegistrationResponseDto;
import org.springframework.stereotype.Component;

import java.util.List;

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

    @Override
    public GetEventRegistrationResponseDto toGetResponse(
        GetEventRegistrationModel model
    ) {
        return new GetEventRegistrationResponseDto(
            model.getId(),
            model.getRegisteredAt(),
            model.getPaymentConfirmedAt(),
            model.getEventFeeId(),
            model.getEventId(),
            model.getUserId(),
            model.getUserLogin(),
            model.getEventTitle(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getVenueName(),
            model.getVenueAddress()
        );
    }

    @Override
    public List<GetEventRegistrationResponseDto> toGetResponseList(
        List<GetEventRegistrationModel> models
    ) {
        return models
            .stream()
            .map(this::toGetResponse)
            .toList();
    }

    @Override
    public ConfirmEventRegistrationResponseDto toConfirmResponse(
        ConfirmEventRegistrationModel model
    ) {
        return new ConfirmEventRegistrationResponseDto(
            model.getId(),
            model.getRegisteredAt(),
            model.getPaymentConfirmedAt(),
            model.getEventFeeId(),
            model.getEventId(),
            model.getUserId()
        );
    }
}
