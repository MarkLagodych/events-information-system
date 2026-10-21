package cz.vut.iis26.eventsis.http.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.ConfirmEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;

import java.util.List;

public interface EventRegistrationPresentationMapper {

    CreatedEventRegistrationResponseDto toCreateResponse(
        CreatedEventRegistrationModel model);

    GetEventRegistrationResponseDto toGetResponse(
        GetEventRegistrationModel model);

    List<GetEventRegistrationResponseDto> toGetResponseList(
        List<GetEventRegistrationModel> models);

    ConfirmEventRegistrationResponseDto toConfirmResponse(
        ConfirmEventRegistrationModel model);
}
