package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import org.springframework.stereotype.Service;

@Service
public class EventService {

    private final EventRepository repository;
    private final CurrentUser currentUser;

    public EventService(
        EventRepository repository,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.currentUser = currentUser;
    }

    // TODO
}
