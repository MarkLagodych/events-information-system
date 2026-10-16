package cz.vut.iis26.eventsis.domain.venue;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import cz.vut.iis26.eventsis.domain.shared.enums.UserRole;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VenueService {

    private final VenueRepository repository;
    private final VenueDomainMapper mapper;
    private final CurrentUser currentUser;

    public VenueService(
        VenueRepository repository,
        VenueDomainMapper mapper,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<ApprovedVenueModel> getAllApproved() {
        return repository.findAllApproved();
    }

    @Transactional(readOnly = true)
    public ApprovedVenueModel getApproved(Long id) {
        return repository
            .findApproved(id)
            .orElseThrow(
                () -> new EntityNotFoundException(
                    "Venue with id: '" + id + "' was not found."
                )
            );
    }

    @Transactional
    @PreAuthorize("hasRole('USER')")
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
    public List<VenueModel> getUserOrAll(GetUserOrAllArgs args) {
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
            throw new AuthorizationDeniedException(
                "Only moderators and administrators can view all venue requests."
            );
        }

        if (args.getStatus() == null) {
            return repository.findAll();
        }

        return repository.findAllByStatus(args.getStatus());
    }
}
