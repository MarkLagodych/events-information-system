package cz.vut.iis26.eventsis.domain.event_registration;

public interface EventRegistrationRepository {

    CreatedEventRegistrationModel save(CreateEventRegistrationRepositoryArgs args);
}
