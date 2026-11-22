package cz.vut.iis26.eventsis.domain.comment.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateCommentRepositoryArgs {

    private final String body;
    private final Long eventId; // FK
    private final UUID authorId; // FK
}
