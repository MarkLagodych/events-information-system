package cz.vut.iis26.eventsis.domain.event_registration.mapper;

import cz.vut.iis26.eventsis.domain.event_registration.ConfirmEventRegistrationModel;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event_registration.GetEventRegistrationModel;

import java.util.UUID;

public interface EventRegistrationDomainMapper {

     CreateEventRegistrationRepositoryArgs toCreateRepositoryArgs(
         CreateEventRegistrationArgs args, UUID userId);

     ConfirmEventRegistrationModel toConfirmModel(GetEventRegistrationModel model);
}
