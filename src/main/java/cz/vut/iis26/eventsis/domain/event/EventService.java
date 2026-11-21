package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.CategoryRepository;
import cz.vut.iis26.eventsis.domain.comment.CommentRepository;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.review.ReviewRepository;
import cz.vut.iis26.eventsis.domain.shared.ApprovalTransitions;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import cz.vut.iis26.eventsis.domain.venue.VenueRepository;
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
    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;
    private final CommentRepository commentRepository;
    private final ReviewRepository reviewRepository;

    public EventService(
        EventRepository repository,
        EventDomainMapper mapper,
        CurrentUser currentUser,
        EventRegistrationRepository registrationRepository,
        CategoryRepository categoryRepository,
        VenueRepository venueRepository,
        CommentRepository commentRepository,
        ReviewRepository reviewRepository
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.registrationRepository = registrationRepository;
        this.categoryRepository = categoryRepository;
        this.venueRepository = venueRepository;
        this.commentRepository = commentRepository;
        this.reviewRepository = reviewRepository;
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

        if (args.isAdvancePaymentRequired() &&
            (args.getFees() == null || args.getFees().isEmpty())) {
            throw new IllegalFieldValueException(
                "Advance payment cannot be required for an event without fees."
            );
        }

        validateCategory(args.getCategoryId());
        validateVenue(args.getVenueId());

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
        GetEventModel event = repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + id + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            event.getStatus(), "Event", id
        );

        validateCategory(event.getCategoryId());
        validateVenue(event.getVenueId());

        return repository.approve(
            new ApproveEventRepositoryArgs(id, currentUser.getId())
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void rejectEvent(RejectEventArgs args) {
        ApprovalTransitions.requireRejectionReason(
            args.getRejectionReason()
        );

        GetEventModel event = repository.findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            event.getStatus(), "Event", args.getId()
        );

        repository.reject(
            mapper.toRejectRepositoryArgs(args, currentUser.getId())
        );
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

        GetEventModel current = repository
            .findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));

        if (args.getFees() != null &&
            registrationRepository.countByEventId(args.getId()) > 0) {
            throw new ResourceConflictException(
                "Cannot replace event fees while registrations exist."
            );
        }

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

        boolean advancePaymentRequired = args.getAdvancePaymentRequired() != null
            ? args.getAdvancePaymentRequired()
            : current.isAdvancePaymentRequired();

        boolean hasFees = args.getFees() != null
            ? !args.getFees().isEmpty()
            : !current.getFees().isEmpty();

        if (advancePaymentRequired && !hasFees) {
            throw new IllegalFieldValueException(
                "Advance payment cannot be required for an event without fees."
            );
        }

        if (args.getCapacity() != null) {
            if (args.getCapacity() <= 0) {
                throw new IllegalFieldValueException(
                    "Event capacity must be positive."
                );
            }

            long registeredCount = registrationRepository
                .countByEventId(args.getId());

            if (args.getCapacity() < registeredCount) {
                throw new ResourceConflictException(
                    "Capacity cannot be lower than the number of registrations."
                );
            }
        }

        if (args.getCategoryId() != null) {
            validateCategory(args.getCategoryId());
        }

        if (args.getVenueId() != null) {
            validateVenue(args.getVenueId());
        }

        return repository.patch(
            mapper.toPatchRepositoryArgs(args)
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void deleteEvent(Long id) {
        repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + id + "' was not found."
            ));

        if (registrationRepository.countByEventId(id) > 0 ||
            commentRepository.existsByEventId(id) ||
            reviewRepository.existsByEventId(id)) {
            throw new ResourceConflictException(
                "Cannot delete an event with registrations, comments or reviews."
            );
        }

        repository.removeById(id);
    }

    private void validateCategory(Long categoryId) {
        if (categoryId == null) {
            throw new IllegalFieldValueException(
                "Category ID is required."
            );
        }

        var category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Category with id: '" + categoryId + "' was not found."
            ));

        if (category.getStatus() != ApprovalStatus.APPROVED) {
            throw new ResourceConflictException(
                "Category must be approved."
            );
        }
    }

    private void validateVenue(Long venueId) {
        if (venueId == null) {
            throw new IllegalFieldValueException(
                "Venue ID is required."
            );
        }

        var venue = venueRepository.findById(venueId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Venue with id: '" + venueId + "' was not found."
            ));

        if (venue.getStatus() != ApprovalStatus.APPROVED) {
            throw new ResourceConflictException(
                "Venue must be approved."
            );
        }
    }
}
