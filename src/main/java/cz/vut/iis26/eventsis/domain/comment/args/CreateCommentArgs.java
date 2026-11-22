package cz.vut.iis26.eventsis.domain.comment.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateCommentArgs {

    private final String body;
    private final Long eventId; // FK
}
