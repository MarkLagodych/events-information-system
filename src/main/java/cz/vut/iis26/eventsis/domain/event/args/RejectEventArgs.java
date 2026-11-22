package cz.vut.iis26.eventsis.domain.event.args;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RejectEventArgs {

    private final Long id; // PK
    private final String rejectionReason;
}
