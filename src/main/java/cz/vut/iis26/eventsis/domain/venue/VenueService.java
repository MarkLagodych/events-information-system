package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.shared.ApprovalTransitions;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import cz.vut.iis26.eventsis.domain.venue.args.*;
import cz.vut.iis26.eventsis.domain.venue.mapper.VenueDomainMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VenueService {

    private final VenueRepository repository;
    private final VenueDomainMapper mapper;
    private final CurrentUser currentUser;
    private final EventRepository eventRepository;

    public VenueService(
        VenueRepository repository,
        VenueDomainMapper mapper,
        CurrentUser currentUser,
        EventRepository eventRepository
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public Page<ApprovedVenueModel> getAllApproved(Pageable pageable) {
        return repository.findAllApproved(pageable);
    }

    @Transactional(readOnly = true)
    public ApprovedVenueModel getApproved(Long id) {
        return repository
            .findApprovedById(id)
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Venue with id: '" + id + "' was not found."
                )
            );
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedVenueModel createVenueTicket(CreateVenueArgs args) {
        return repository.save(
            mapper.toCreateRepositoryArgs(
                currentUser.getId(),
                args
            )
        );
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public Page<VenueModel> getUserOrAll(GetUserOrAllVenuesArgs args, Pageable pageable) {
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
                "Only moderators and administrators can view all venue requests."
            );
        }

        if (args.getStatus() == null) {
            return repository.findAll(pageable);
        }

        return repository.findAllByStatus(args.getStatus(), pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public VenueModel getVenue(Long id) {
        VenueModel model = repository
            .findById(id)
            .orElseThrow(
                () -> new ResourceNotFoundException(
                    "Venue with id: '" + id + "' was not found."
                )
            );

        if (currentUser.hasAnyRole(UserRole.MODERATOR, UserRole.ADMIN)) {
            return model;
        }

        if (!currentUser.getId().equals(model.getProposedById())) {
            throw new UnauthorizedException(
                "User cannot access another user's data."
            );
        }

        return model;
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public ApprovedVenueModel approveVenue(Long id) {
        VenueModel venue = repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Venue with id: '" + id + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            venue.getStatus(), "Venue", id
        );

        return repository.approve(
            new ApproveVenueRepositoryArgs(id, currentUser.getId())
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void rejectVenue(RejectVenueArgs args) {
        ApprovalTransitions.requireRejectionReason(
            args.getRejectionReason()
        );

        VenueModel venue = repository.findByIdForUpdate(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Venue with id: '" + args.getId() + "' was not found."
            ));

        ApprovalTransitions.requirePending(
            venue.getStatus(), "Venue", args.getId()
        );

        repository.reject(
            mapper.toRejectRepositoryArgs(args, currentUser.getId())
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public PatchedVenueModel patchVenue(PatchVenueArgs args) {
        if (args.getStatus() != null ||
            args.getRejectionReason() != null) {
            throw new IllegalFieldValueException(
                "Use the venue approval or rejection endpoint."
            );
        }

        return repository.patch(
            mapper.toPatchRepositoryArgs(args)
        );
    }

    @Transactional
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN')")
    public void deleteVenue(Long id) {
        repository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Venue with id: '" + id + "' was not found."
            ));

        if (eventRepository.existsByVenueId(id)) {
            throw new ResourceConflictException(
                "Cannot delete a venue used by an event."
            );
        }

        repository.removeById(id);
    }
}
