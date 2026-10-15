package cz.vut.iis26.eventsis.domain.venue;

import org.springframework.stereotype.Service;

@Service
public class VenueService {

    private final VenueRepository repository;

    public VenueService(VenueRepository repository) {
        this.repository = repository;
    }

    // TODO
}
