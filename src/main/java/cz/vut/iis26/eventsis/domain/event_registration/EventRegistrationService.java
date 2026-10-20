package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import org.springframework.stereotype.Service;

@Service
public class EventRegistrationService {

    private final EventRegistrationRepository repository;
    private final EventRegistrationDomainMapper mapper;
    private final CurrentUser currentUser;

    public EventRegistrationService(
        EventRegistrationRepository repository,
        EventRegistrationDomainMapper mapper,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
    }

    // TODO
}
