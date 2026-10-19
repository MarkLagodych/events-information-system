package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class EventController {

    // TODO: GET /api/events
    @GetMapping("/events")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllApprovedEvents(
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/events/{eventId}
    @GetMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEvent(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/event-requests
    @PostMapping("/event-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createEventTicket(
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/event-requests?mine=true/false&status=PENDING/REJECTED/APPROVED
    @GetMapping("/event-requests")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllEvents(
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/event-requests/{eventId}
    @GetMapping("/event-requests/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventTicket(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/event-requests/{eventId}/approve
    @PostMapping("/event-requests/{eventId}/approve")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto approveEventTicket(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/event-requests/{eventId}/reject
    @PostMapping("/event-requests/{eventId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectEventTicket(@PathVariable("eventId") Long eventId) {
    }

    // TODO: PATCH /api/events/{eventId}
    @PatchMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateApprovedEvent(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: DELETE	/api/events/{eventId}
    @DeleteMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEvent(@PathVariable("eventId") Long eventId) {
    }
}
