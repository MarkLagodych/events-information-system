package cz.vut.iis26.eventsis.http.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.CreatedEventRegistrationModel;

public interface EventRegistrationPresentationMapper {

    CreatedEventRegistrationResponseDto toCreateResponse(
        CreatedEventRegistrationModel model);
}
