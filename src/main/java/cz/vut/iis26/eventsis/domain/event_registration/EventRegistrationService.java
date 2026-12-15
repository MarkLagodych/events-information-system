package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.domain.event_registration.mapper.EventRegistrationDomainMapper;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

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

    @Transactional(readOnly = true)
    public long getEventRegistrationCount(Long eventId) {
        eventRepository.findApprovedById(eventId).orElseThrow(
            () -> new ResourceNotFoundException(
                "Approved event with id: '" + eventId + "' was not found."
            )
        );

        return repository.countByEventId(eventId);
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedEventRegistrationModel saveEventRegistration(
        CreateEventRegistrationArgs args
    ) {
        GetEventModel event = eventRepository
            .findByIdForUpdate(args.getEventId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getEventId() + "' was not found."
            ));

        if (event.getStatus() != ApprovalStatus.APPROVED) {
            throw new IllegalFieldValueException(
                "You can register only to approved events."
            );
        }

        if (!event.getStartsAt().isAfter(Instant.now())) {
            throw new IllegalFieldValueException(
                "Registration is closed for this event."
            );
        }

        if (event.getFees().isEmpty()) {
            if (args.getEventFeeId() != null) {
                throw new IllegalFieldValueException(
                    "This event is free. Do not select a fee."
                );
            }
        } else {
            if (args.getEventFeeId() == null) {
                throw new IllegalFieldValueException(
                    "You must select a fee for this event."
                );
            }

            boolean validFee = event.getFees()
                .stream()
                .anyMatch(fee ->
                    fee.getId().equals(args.getEventFeeId()));

            if (!validFee) {
                throw new IllegalFieldValueException(
                    "The selected fee does not belong to this event."
                );
            }
        }

        if (repository.existsByUserIdAndEventId(
            currentUser.getId(),
            event.getId()
        )) {
            throw new ResourceConflictException(
                "You are already registered to this event."
            );
        }

        if (event.getCapacity() != null) {
            long registrations = repository.countByEventId(
                event.getId()
            );

            if (registrations >= event.getCapacity()) {
                throw new ResourceConflictException(
                    "Event capacity has been reached."
                );
            }
        }

        return repository.save(
            mapper.toCreateRepositoryArgs(
                args,
                currentUser.getId()
            )
        );
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public Page<GetEventRegistrationModel> getUserOrAllEventRegistrations(
        boolean mine,
        Pageable pageable
    ) {
        if (mine) {
            return repository.findAllByUserId(currentUser.getId(), pageable);
        }

        if (!currentUser.hasAnyRole(UserRole.ADMIN)) {
            throw new UnauthorizedException(
                "Only administrators can view all event registrations."
            );
        }

        return repository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public Page<GetEventRegistrationModel> getEventRegistrations(Long eventId, Pageable pageable) {
        GetEventModel event = eventRepository
            .findById(eventId)
            .orElseThrow(
                (() -> new ResourceNotFoundException(
                    "Event with id: '" + eventId + "' was not found."
                ))
            );

        boolean isOrganizer =
            currentUser.getId().equals(event.getOrganizerId());

        if (!isOrganizer && !currentUser.hasAnyRole(
            UserRole.MODERATOR,
            UserRole.ADMIN
        )) {
            throw new UnauthorizedException(
                "Only the organizer or admin" +
                    " can view all event registrations."
            );
        }

        return repository.findAllByEventId(eventId, pageable);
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

        if (isOwner || currentUser.hasAnyRole(
            UserRole.MODERATOR,
            UserRole.ADMIN
        )) {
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
                "Only the registration owner, event organizer, moderator or an " +
                    "administrator can view this registration."
            );
        }

        return registration;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public Page<PendingPaymentModel> getPendingPayments(Pageable pageable) {
        return repository.findPendingPayments(
            currentUser.getId(),
            currentUser.hasAnyRole(UserRole.ADMIN, UserRole.MODERATOR),
            Instant.now(),
            pageable
        );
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
        if (registration.getEventFeeId() == null) {
            throw new IllegalFieldValueException(
                "Free event registration does not require payment confirmation."
            );
        }

        GetEventModel event = eventRepository
            .findById(registration.getEventId())
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Event with id: '" + registration.getEventId()
                        + "' was not found."
                )
            );
        boolean isOrganizer = currentUser.getId().equals(event.getOrganizerId());
        boolean isAdminOrModerator = currentUser.hasAnyRole(UserRole.ADMIN, UserRole.MODERATOR);

        if (!isOrganizer && !isAdminOrModerator) {
            throw new UnauthorizedException(
                "Only the event organizer, administrator or moderator can confirm payment."
            );
        }

        if (!event.isAdvancePaymentRequired()) {
            throw new IllegalFieldValueException(
                "Advance payment is not required for this event."
            );
        }

        boolean requiresPayment = event.getFees().stream().anyMatch(fee ->
            fee.getId().equals(registration.getEventFeeId()) && fee.getPrice().signum() > 0
        );
        if (!requiresPayment) {
            throw new IllegalFieldValueException("The selected ticket does not require payment.");
        }

        if (!event.getStartsAt().isAfter(Instant.now())
            && registration.getPaymentConfirmedAt() == null) {
            throw new ResourceConflictException(
                "Advance payment cannot be confirmed after the event has started."
            );
        }

        return mapper.toConfirmModel(
            repository.confirmPayment(id)
        );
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

        GetEventModel event = eventRepository
            .findByIdForUpdate(registration.getEventId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + registration.getEventId() + "' was not found."
            ));
        if (!event.getStartsAt().isAfter(Instant.now())) {
            throw new ResourceConflictException(
                "Registration cannot be cancelled after the event has started."
            );
        }

        repository.deleteById(id);
    }
}
