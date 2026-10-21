package cz.vut.iis26.eventsis.domain.event_registration;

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
}
