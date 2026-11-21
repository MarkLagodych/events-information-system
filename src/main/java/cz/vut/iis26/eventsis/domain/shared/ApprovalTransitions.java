package cz.vut.iis26.eventsis.domain.shared;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;

public final class ApprovalTransitions {

    private ApprovalTransitions() {
    }

    public static void requirePending(
        ApprovalStatus status,
        String resource,
        Long id
    ) {
        if (status != ApprovalStatus.PENDING) {
            throw new ResourceConflictException(
                resource + " with id: '" + id +
                    "' has already been reviewed."
            );
        }
    }

    public static void requireRejectionReason(String reason) {
        if (reason == null || reason.isBlank()) {
            throw new IllegalFieldValueException(
                "Rejection reason cannot be blank."
            );
        }
    }
}
