package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventService {

    private final EventRepository repository;
    private final EventDomainMapper mapper;
    private final CurrentUser currentUser;

    public EventService(
        EventRepository repository,
        EventDomainMapper mapper,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.currentUser = currentUser;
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
                () -> new EntityNotFoundException(
                    "Entity with id: '" + id + "' was not found."
                )
            );
    }

    @Transactional
    @PreAuthorize("isAuthenticated()")
    public CreatedEventModel createEventTicket(CreateEventArgs args) {
        return repository.save(
            mapper.toCreateRepositoryArgs(args, currentUser.getId())
        );
    }
}
