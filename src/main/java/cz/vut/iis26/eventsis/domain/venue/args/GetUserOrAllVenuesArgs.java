package cz.vut.iis26.eventsis.domain.venue.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GetUserOrAllVenuesArgs {

    private final boolean mine;
    private final ApprovalStatus status;
}
