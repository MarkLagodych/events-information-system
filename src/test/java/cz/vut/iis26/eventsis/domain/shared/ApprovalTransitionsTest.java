package cz.vut.iis26.eventsis.domain.shared;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.IllegalFieldValueException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ApprovalTransitionsTest {
    @Test void pendingCanBeReviewed() {
        assertDoesNotThrow(() -> ApprovalTransitions.requirePending(ApprovalStatus.PENDING, "Event", 1L));
    }
    @Test void approvedCannotBeReviewedAgain() {
        assertThrows(ResourceConflictException.class,
            () -> ApprovalTransitions.requirePending(ApprovalStatus.APPROVED, "Event", 1L));
    }
    @Test void rejectedCannotBeReviewedAgain() {
        assertThrows(ResourceConflictException.class,
            () -> ApprovalTransitions.requirePending(ApprovalStatus.REJECTED, "Event", 1L));
    }
    @Test void rejectionReasonCannotBeNull() {
        assertThrows(IllegalFieldValueException.class,
            () -> ApprovalTransitions.requireRejectionReason(null));
    }
    @Test void rejectionReasonCannotBeWhitespace() {
        assertThrows(IllegalFieldValueException.class,
            () -> ApprovalTransitions.requireRejectionReason(" \t "));
    }
    @Test void rejectionReasonMayBeNonEmpty() {
        assertDoesNotThrow(() -> ApprovalTransitions.requireRejectionReason("Incomplete data"));
    }
}
