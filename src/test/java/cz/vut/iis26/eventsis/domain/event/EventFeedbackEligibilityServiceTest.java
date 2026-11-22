package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static cz.vut.iis26.eventsis.support.Fixtures.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EventFeedbackEligibilityServiceTest {
    private final EventRepository events = mock(EventRepository.class);
    private final EventFeedbackEligibilityService service = new EventFeedbackEligibilityService(events);

    @Test void missingEventCannotBeReviewed() {
        assertThrows(ResourceNotFoundException.class, () -> service.assertCanPublish(1L));
    }

    @Test void pendingEventCannotBeReviewed() {
        when(events.findById(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.PENDING)));
        assertThrows(ResourceConflictException.class, () -> service.assertCanPublish(1L));
    }

    @Test void rejectedEventCannotBeReviewed() {
        when(events.findById(1L)).thenReturn(Optional.of(upcoming(ApprovalStatus.REJECTED)));
        assertThrows(ResourceConflictException.class, () -> service.assertCanPublish(1L));
    }

    @Test void ongoingApprovedEventCannotBeReviewed() {
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, PAST, FUTURE, null, List.of(), false)));
        assertThrows(ResourceConflictException.class, () -> service.assertCanPublish(1L));
    }

    @Test void finishedApprovedEventMayBeReviewed() {
        when(events.findById(1L)).thenReturn(Optional.of(event(
            ApprovalStatus.APPROVED, PAST, PAST.plusSeconds(3600), null, List.of(), false)));
        assertDoesNotThrow(() -> service.assertCanPublish(1L));
    }

    @Test void readingFeedbackRequiresApprovedEvent() {
        assertThrows(ResourceNotFoundException.class, () -> service.assertApprovedEventExists(1L));
        verify(events).findApprovedById(1L);
    }
}
