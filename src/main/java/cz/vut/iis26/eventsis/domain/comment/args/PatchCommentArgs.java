package cz.vut.iis26.eventsis.domain.comment.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PatchCommentArgs {

    private final Long id; // PK
    private final String body;
}
