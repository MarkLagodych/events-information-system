package cz.vut.iis26.eventsis.domain.review.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchReviewArgs {

    private final Long id; // PK
    private final Integer rating;
}
