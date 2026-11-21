package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventService {

    private final EventRepository repository;
    private final EventDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventRegistrationRepository registrationRepository;

    public EventService(
        EventRepository repository,
        EventDomainMapper mapper,
        CurrentUser currentUser,
        EventRegistrationRepository registrationRepository
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.registrationRepository = registrationRepository;
    }

    @Transactional(readOnly = true)
    public List<ApprovedEventModel> getAllApproved() {
        return repository.findAllApproved();
    }

    @Transactional(readOnly = true)
    public ApprovedEventModel getApprovedById(Long id) {
        return repository
            .findApprovedById(id)
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Entity with id: '" + id + "' was not found."
                )
            );
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedEventModel createEventTicket(CreateEventArgs args) {
        if (args.getStartsAt().compareTo(args.getEndsAt()) >= 0) {
            throw new IllegalFieldValueException(
                "Event has to start before it ends."
            );
        }

        return repository.save(
            mapper.toCreateRepositoryArgs(args, currentUser.getId())
        );
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<GetEventModel> getUserOrAll(GetUserOrAllEventsArgs args) {
        if (args.isMine()) {
            if (args.getStatus() == null) {
                return repository.findAllByProposedById(currentUser.getId());
            }

            return repository.findAllByProposedByIdAndStatus(
                currentUser.getId(),
                args.getStatus()
            );
        }

        if (!currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new UnauthorizedException(
                "Only moderators and administrators can view all event requests."
            );
        }

        if (args.getStatus() == null) {
            return repository.findAll();
        }

        return repository.findAllByStatus(args.getStatus());
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public GetEventModel getEventTicket(Long id) {
        GetEventModel model = repository
            .findById(id)
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Event with id: '" + id + "' was not found."
                )
            );

        if (currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            return model;
        }

        if (!currentUser.getId().equals(model.getOrganizerId())) {
            throw new UnauthorizedException(
                "User cannot access another user's data."
            );
        }

        return model;
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public ApprovedEventModel approveEvent(Long id) {
        return repository.approve(
            new ApproveEventRepositoryArgs(id, currentUser.getId()));
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void rejectVenue(RejectEventArgs args) {
        repository.reject(mapper.toRejectRepositoryArgs(args, currentUser.getId()));
    }


    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public PatchedEventModel patchEvent(PatchEventArgs args) {
        if (args.getStatus() != null ||
            args.getRejectionReason() != null) {
            throw new IllegalFieldValueException(
                "Use the event approval or rejection endpoint."
            );
        }

        if (args.getFees() != null &&
            registrationRepository.countByEventId(args.getId()) > 0) {
            throw new ResourceConflictException(
                "Cannot replace event fees while registrations exist."
            );
        }

        GetEventModel current = repository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));

        if (args.getTitle() != null &&
            args.getTitle().isBlank()) {
            throw new IllegalFieldValueException(
                "Event title cannot be blank."
            );
        }

        Instant startsAt = args.getStartsAt() != null
            ? args.getStartsAt()
            : current.getStartsAt();

        Instant endsAt = args.getEndsAt() != null
            ? args.getEndsAt()
            : current.getEndsAt();

        if (!startsAt.isBefore(endsAt)) {
            throw new IllegalFieldValueException(
                "Event has to start before it ends."
            );
        }

        if (args.getCapacity() != null) {
            if (args.getCapacity() <= 0) {
                throw new IllegalFieldValueException(
                    "Event capacity must be positive."
                );
            }

            long registeredCount = registrationRepository
                .findAllByEventId(args.getId())
                .size();

            if (args.getCapacity() < registeredCount) {
                throw new ResourceConflictException(
                    "Capacity cannot be lower than the number of registrations."
                );
            }
        }

        return repository.patch(
            mapper.toPatchRepositoryArgs(args)
        );
    }


    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void deleteEvent(Long id) {
        repository.removeById(id);
    }
}
