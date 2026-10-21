package cz.vut.iis26.eventsis.domain.review;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchedReviewModel {

    private final Long id; // PK
    private final Integer rating;
    private final Long eventId; // FK
    private final UUID authorId;
}
