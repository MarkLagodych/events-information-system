package cz.vut.iis26.eventsis.domain.review.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateReviewRepositoryArgs {

    private final Integer rating;
    private final Long eventId; // FK
    private final UUID authorId; // FK
}
