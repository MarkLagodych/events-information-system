package cz.vut.iis26.eventsis.domain.review;

import cz.vut.iis26.eventsis.domain.auth.CurrentUser;
import org.springframework.stereotype.Service;

@Service
public class ReviewService {

    private final ReviewRepository repository;
    private final CurrentUser currentUser;

    public ReviewService(
        ReviewRepository repository,
        CurrentUser currentUser
    ) {
        this.repository = repository;
        this.currentUser = currentUser;
    }
}
