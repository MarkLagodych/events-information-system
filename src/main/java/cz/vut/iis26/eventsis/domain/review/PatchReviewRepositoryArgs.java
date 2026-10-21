package cz.vut.iis26.eventsis.domain.review;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchReviewRepositoryArgs {

    private final Long id; // PK
    private final Integer rating;
}
