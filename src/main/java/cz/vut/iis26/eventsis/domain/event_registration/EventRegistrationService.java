package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventRegistrationService {

    private final EventRegistrationRepository repository;
    private final EventRegistrationDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventRepository eventRepository;

    public EventRegistrationService(
        EventRegistrationRepository repository,
        EventRegistrationDomainMapper mapper,
        CurrentUser currentUser,
        EventRepository eventRepository
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.eventRepository = eventRepository;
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
    public List<GetEventRegistrationModel> getUserOrAllEventRegistrations(
        boolean mine
    ) {
        if (mine) {
            return repository.findAllByUserId(currentUser.getId());
        }

        if (!currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new AuthorizationDeniedException(
                "Only moderators and administrators can view all event registrations."
            );
        }

        return repository.findAll();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<GetEventRegistrationModel> getEventRegistrations(Long eventId) {
        GetEventModel event = eventRepository
            .findById(eventId)
            .orElseThrow(
                (() -> new EntityNotFoundException(
                    "Event with id: '" + eventId + "' was not found."
                ))
            );

        boolean isOrganizer =
            currentUser.getId().equals(event.getOrganizerId());

        if (!isOrganizer && !currentUser.hasAnyRole(UserRole.ADMIN)) {
            throw new AuthorizationDeniedException(
                "Only the organizer or admin" +
                    " can view all event registrations."
            );
        }

        return repository.findAllByEventId(eventId);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public GetEventRegistrationModel getEventRegistrationDetails(Long id) {
        GetEventRegistrationModel registration = repository
            .findById(id)
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Registration with id: '" + id + "' was not found"
                )
            );

        boolean isOwner =
            currentUser.getId().equals(registration.getUserId());

        if (isOwner || currentUser.hasAnyRole(UserRole.ADMIN)) {
            return registration;
        }

        GetEventModel event = eventRepository
            .findById(registration.getEventId())
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Event with id: '" + registration.getEventId()
                        + "' was not found."
                )
            );
        if (!currentUser.getId().equals(event.getOrganizerId())) {
            throw new AuthorizationDeniedException(
                "Only the registration owner, event organizer or an " +
                    "administrator can view this registration."
            );
        }

        return registration;
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public ConfirmEventRegistrationModel confirmPayment(Long id) {
        GetEventRegistrationModel registration = repository
            .findById(id)
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Registration with id: '" + id + "' was not found"
                )
            );
        GetEventModel event = eventRepository
            .findById(registration.getEventId())
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Event with id: '" + registration.getEventId()
                        + "' was not found."
                )
            );
        if (!currentUser.getId().equals(event.getOrganizerId())) {
            throw new AuthorizationDeniedException(
                "Only organizer can confirm registration."
            );
        }

        return mapper.toConfirmModel(registration);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void cancelEventRegistration(Long id) {
        GetEventRegistrationModel registration = repository
            .findById(id)
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Registration with id: '" + id + "' was not found"
                )
            );
        if (!currentUser.getId().equals(registration.getUserId())) {
            throw new AuthorizationDeniedException(
                "You can cancel only your registration."
            );
        }

        repository.deleteById(id);
    }
}
