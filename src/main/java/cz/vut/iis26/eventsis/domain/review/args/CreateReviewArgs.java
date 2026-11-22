package cz.vut.iis26.eventsis.domain.review.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateReviewArgs {

    private final Integer rating;
    private final Long eventId; // FK
}
