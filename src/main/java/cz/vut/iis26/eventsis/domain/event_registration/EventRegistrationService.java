package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedEventRegistrationModel saveEventRegistration(
        CreateEventRegistrationArgs args
    ) {
        return repository.save(mapper.toCreateRepositoryArgs(
            args,
            currentUser.getId()
        ));
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public void getUserOrAllEventRegistrations() {
        // TODO: with mine and status query
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public void getEventRegistrations() {
        // TODO: all registrations to given event;
        //  only admin, moderator and who created can access
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public void getEventRegistrationDetails() {
        // TODO: only admin, moderator and owner of given registration
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void confirmPayment() {
        // TODO: payment confirmation, only who created given event registration!
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void cancelEventRegistration() {
        // TODO: cancel registration, only who joined
    }
}
