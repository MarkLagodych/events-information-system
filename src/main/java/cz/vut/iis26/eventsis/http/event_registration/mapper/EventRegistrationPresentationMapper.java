package cz.vut.iis26.eventsis.http.event_registration.mapper;

import cz.vut.iis26.eventsis.domain.event_registration.ConfirmEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.ConfirmEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.CreatedEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.GetEventRegistrationResponseDto;
import org.springframework.data.domain.Page;

public interface EventRegistrationPresentationMapper {

    CreatedEventRegistrationResponseDto toCreateResponse(
        CreatedEventRegistrationModel model);

    GetEventRegistrationResponseDto toGetResponse(
        GetEventRegistrationModel model);

    Page<GetEventRegistrationResponseDto> toGetResponseList(
        Page<GetEventRegistrationModel> models);

    ConfirmEventRegistrationResponseDto toConfirmResponse(
        ConfirmEventRegistrationModel model);
}
