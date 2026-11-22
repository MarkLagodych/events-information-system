package cz.vut.iis26.eventsis.domain.event.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class RejectEventRepositoryArgs {

    private final Long id; // PK
    private final String rejectionReason;
    private final ApprovalStatus status = ApprovalStatus.REJECTED;
    private final UUID reviewedById; // FK
}
