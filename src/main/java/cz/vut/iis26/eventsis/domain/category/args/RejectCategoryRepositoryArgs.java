package cz.vut.iis26.eventsis.domain.category.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class RejectCategoryRepositoryArgs {

    private final Long id; // PK
    private final ApprovalStatus status;
    private final String rejectionReason;
    private final UUID reviewedById; // FK
}
