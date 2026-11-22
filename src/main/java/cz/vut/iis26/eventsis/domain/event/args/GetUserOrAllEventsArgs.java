package cz.vut.iis26.eventsis.domain.event.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GetUserOrAllEventsArgs {

    private final boolean mine;
    private final ApprovalStatus status;
}
