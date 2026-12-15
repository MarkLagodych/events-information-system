package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.category.CategoryRepository;
import cz.vut.iis26.eventsis.domain.comment.CommentRepository;
import cz.vut.iis26.eventsis.domain.event.args.*;
import cz.vut.iis26.eventsis.domain.event.mapper.EventDomainMapper;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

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
    public Page<ApprovedEventModel> getAllApproved(Long categoryId, Pageable pageable) {
        if (categoryId == null) {
            return repository.findAllApproved(pageable);
        }

        List<CategoryModel> categories = categoryRepository.findAllApproved();

        boolean exists = categories.stream()
            .anyMatch(category -> category.getId().equals(categoryId));

        if (!exists) {
            throw new ResourceNotFoundException(
                "Approved category with id: '" + categoryId + "' was not found."
            );
        }

        Map<Long, List<Long>> children = new HashMap<>();

        for (CategoryModel category : categories) {
            if (category.getParentId() != null) {
                children.computeIfAbsent(
                    category.getParentId(),
                    id -> new ArrayList<>()
                ).add(category.getId());
            }
        }

        Set<Long> categoryIds = new HashSet<>();
        Deque<Long> remaining = new ArrayDeque<>();
        remaining.add(categoryId);

        while (!remaining.isEmpty()) {
            Long id = remaining.removeFirst();

            if (categoryIds.add(id)) {
                remaining.addAll(
                    children.getOrDefault(id, List.of())
                );
            }
        }

        return repository.findAllApprovedByCategoryIds(categoryIds, pageable);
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
        if (!args.getStartsAt().isAfter(Instant.now())) {
            throw new IllegalFieldValueException(
                "Event must start in the future."
            );
        }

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
    public Page<GetEventModel> getUserOrAll(GetUserOrAllEventsArgs args, Pageable pageable) {
        if (args.isMine()) {
            if (args.getStatus() == null) {
                return repository.findAllByProposedById(currentUser.getId(), pageable);
            }

            return repository.findAllByProposedByIdAndStatus(
                currentUser.getId(),
                args.getStatus(),
                pageable
            );
        }

        if (!currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            throw new UnauthorizedException(
                "Only moderators and administrators can view all event requests."
            );
        }

        if (args.getStatus() == null) {
            return repository.findAll(pageable);
        }

        return repository.findAllByStatus(args.getStatus(), pageable);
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

        if (!event.getStartsAt().isAfter(Instant.now())) {
            throw new ResourceConflictException(
                "Cannot approve an event that has already started."
            );
        }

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
    @PreAuthorize("isAuthenticated()")
    public PatchedEventModel patchEvent(PatchEventArgs args) {
        if (args.getStatus() != null ||
            args.getRejectionReason() != null) {
            throw new IllegalFieldValueException(
                "Use the event approval or rejection endpoint."
            );
        }

        GetEventModel current = repository.findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));

        boolean moderator = currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN);
        boolean organizer = currentUser.getId().equals(current.getOrganizerId());

        if (!moderator && !organizer) {
            throw new UnauthorizedException(
                "Only the event organizer, moderator or administrator can edit this event."
            );
        }

        if (args.getTitle() != null && args.getTitle().isBlank()) {
            throw new IllegalFieldValueException(
                "Event title cannot be blank."
            );
        }

        Instant startsAt = current.getStartsAt();
        Instant endsAt = current.getEndsAt();

        if (args.getStartsAt() != null &&
            !args.getStartsAt().isAfter(Instant.now())) {
            throw new IllegalFieldValueException(
                "Event must start in the future."
            );
        }

        if (args.getStartsAt() != null) {
            startsAt = args.getStartsAt();
        }

        if (args.getEndsAt() != null) {
            endsAt = args.getEndsAt();
        }

        if (!startsAt.isBefore(endsAt)) {
            throw new IllegalFieldValueException(
                "Event has to start before it ends."
            );
        }

        boolean advancePaymentRequired = current.isAdvancePaymentRequired();
        boolean hasFees = !current.getFees().isEmpty();

        if (args.getAdvancePaymentRequired() != null) {
            advancePaymentRequired = args.getAdvancePaymentRequired();
        }

        if (args.getFees() != null) {
            hasFees = !args.getFees().isEmpty();
        }

        if (advancePaymentRequired && !hasFees) {
            throw new IllegalFieldValueException(
                "Advance payment cannot be required for an event without fees."
            );
        }

        if (args.getCapacity() != null && args.getCapacity() <= 0) {
            throw new IllegalFieldValueException(
                "Event capacity must be positive."
            );
        }

        if (Boolean.TRUE.equals(args.getRemoveCapacity())
            && args.getCapacity() != null) {
            throw new IllegalFieldValueException(
                "Cannot set capacity and removeCapacity at the same time."
            );
        }

        boolean eventChanged = hasEventChanged(args, current);

        if (eventChanged && (
            registrationRepository.countByEventId(args.getId()) > 0 ||
                commentRepository.existsByEventId(args.getId()) ||
                reviewRepository.existsByEventId(args.getId())
        )) {
            throw new ResourceConflictException(
                "Cannot modify an event with existing registrations, comments or reviews."
            );
        }

        if (args.getCategoryId() != null) {
            validateCategory(args.getCategoryId());
        }

        if (args.getVenueId() != null) {
            validateVenue(args.getVenueId());
        }

        boolean resetApproval = eventChanged &&
            current.getStatus() != ApprovalStatus.PENDING;

        return repository.patch(
            mapper.toPatchRepositoryArgs(args, resetApproval)
        );
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public void deleteEvent(Long id) {
        GetEventModel event = repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + id + "' was not found."
            ));

        boolean moderator = currentUser.hasAnyRole(
            UserRole.MODERATOR, UserRole.ADMIN
        );
        boolean organizer = currentUser.getId().equals(
            event.getOrganizerId()
        );

        if (!moderator && !organizer) {
            throw new UnauthorizedException(
                "Only the event organizer, moderator or administrator can delete this event."
            );
        }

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

    private boolean hasEventChanged(PatchEventArgs args, GetEventModel current) {
        if (args.getTitle() != null &&
            !args.getTitle().equals(current.getTitle())) {
            return true;
        }

        if (args.getDescription() != null &&
            !args.getDescription().equals(current.getDescription())) {
            return true;
        }

        if (args.getStartsAt() != null &&
            !args.getStartsAt().equals(current.getStartsAt())) {
            return true;
        }

        if (args.getEndsAt() != null &&
            !args.getEndsAt().equals(current.getEndsAt())) {
            return true;
        }

        if (Boolean.TRUE.equals(args.getRemoveCapacity())
            && current.getCapacity() != null) {
            return true;
        }

        if (args.getCapacity() != null &&
            !args.getCapacity().equals(current.getCapacity())) {
            return true;
        }

        if (args.getAdvancePaymentRequired() != null &&
            args.getAdvancePaymentRequired() != current.isAdvancePaymentRequired()) {
            return true;
        }

        if (args.getFees() != null) {
            return true;
        }

        if (args.getCategoryId() != null &&
            !args.getCategoryId().equals(current.getCategoryId())) {
            return true;
        }

        if (args.getVenueId() != null &&
            !args.getVenueId().equals(current.getVenueId())) {
            return true;
        }

        return false;
    }
}
