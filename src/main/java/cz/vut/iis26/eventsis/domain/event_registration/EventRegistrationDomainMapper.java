package cz.vut.iis26.eventsis.domain.event_registration;

import java.util.UUID;

public interface EventRegistrationDomainMapper {

     CreateEventRegistrationRepositoryArgs toCreateRepositoryArgs(
         CreateEventRegistrationArgs args, UUID userId);

     ConfirmEventRegistrationModel toConfirmModel(GetEventRegistrationModel model);
}
