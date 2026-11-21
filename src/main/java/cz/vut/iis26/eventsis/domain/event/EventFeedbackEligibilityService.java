package cz.vut.iis26.eventsis.domain.event;

import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationRepository;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceConflictException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.shared.exceptions.UnauthorizedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
public class EventFeedbackEligibilityService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;

    public EventFeedbackEligibilityService(
        EventRepository eventRepository,
        EventRegistrationRepository registrationRepository
    ) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
    }

    public void assertCanPublish(Long eventId, UUID userId) {
        GetEventModel event = eventRepository.findById(eventId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + eventId + "' was not found."
            ));

        if (event.getEndsAt().isAfter(Instant.now())) {
            throw new ResourceConflictException(
                "You can comment on or review an event only after it has ended."
            );
        }

        if (!registrationRepository.existsByUserIdAndEventId(userId, eventId)) {
            throw new UnauthorizedException(
                "Only users registered for this event can comment on or review it."
            );
        }
    }
}
