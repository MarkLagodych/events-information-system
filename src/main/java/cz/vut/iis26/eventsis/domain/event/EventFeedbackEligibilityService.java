package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class EventFeedbackEligibilityService {

    private final EventRepository eventRepository;

    public EventFeedbackEligibilityService(
        EventRepository eventRepository
    ) {
        this.eventRepository = eventRepository;
    }

    public void assertCanPublish(Long eventId) {
        GetEventModel event = eventRepository.findById(eventId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + eventId + "' was not found."
            ));

        if (event.getStatus() != ApprovalStatus.APPROVED) {
            throw new ResourceConflictException(
                "Only approved events can be reviewed or commented on."
            );
        }

        if (event.getEndsAt().isAfter(Instant.now())) {
            throw new ResourceConflictException(
                "You can comment on or review an event only after it has ended."
            );
        }
    }

    public void assertApprovedEventExists(Long eventId) {
        eventRepository.findApprovedById(eventId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Approved event with id: '" + eventId + "' was not found."
            ));
    }
}
