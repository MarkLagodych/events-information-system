package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.security.access.prepost.PreAuthorize;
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
        if (!eventRepository.existsById(args.getEventId())) {
            throw new IllegalFieldValueException(
                "You cannot register to non-existing event."
            );
        }

        if(!eventRepository.existsFeeById(args.getEventId(), args.getEventFeeId())) {
            throw new IllegalFieldValueException(
                "You cannot pay non-existing fee."
            );
        }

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
            throw new UnauthorizedException(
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
                (() -> new ResourceNotFoundException(
                    "Event with id: '" + eventId + "' was not found."
                ))
            );

        boolean isOrganizer =
            currentUser.getId().equals(event.getOrganizerId());

        if (!isOrganizer && !currentUser.hasAnyRole(UserRole.ADMIN)) {
            throw new UnauthorizedException(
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
                () -> new ResourceNotFoundException(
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
                () -> new ResourceNotFoundException(
                    "Event with id: '" + registration.getEventId()
                        + "' was not found."
                )
            );
        if (!currentUser.getId().equals(event.getOrganizerId())) {
            throw new UnauthorizedException(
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
                () -> new ResourceNotFoundException(
                    "Registration with id: '" + id + "' was not found"
                )
            );
        GetEventModel event = eventRepository
            .findById(registration.getEventId())
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Event with id: '" + registration.getEventId()
                        + "' was not found."
                )
            );
        if (!currentUser.getId().equals(event.getOrganizerId())) {
            throw new UnauthorizedException(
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
                () -> new ResourceNotFoundException(
                    "Registration with id: '" + id + "' was not found"
                )
            );
        if (!currentUser.getId().equals(registration.getUserId())) {
            throw new UnauthorizedException(
                "You can cancel only your registration."
            );
        }

        repository.deleteById(id);
    }
}
