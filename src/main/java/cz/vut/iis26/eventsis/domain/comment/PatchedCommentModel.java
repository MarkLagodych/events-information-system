package cz.vut.iis26.eventsis.domain.comment;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class PatchedCommentModel {

    private final Long id; // PK
    private final String body;
    private final Instant createdAt;
    private final Long eventId; // FK
    private final UUID authorId; // FK
}
