package cz.vut.iis26.eventsis.domain.category.args;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateCategoryRepositoryArgs {

    private final String name;
    private final ApprovalStatus status = ApprovalStatus.PENDING;
    private final Long parentId; // FK
    private final UUID proposedById; // FK
}
