package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class VenueController {

    // TODO: GET /api/venues
    @GetMapping("/venues")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllApprovedVenues(
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/venues/{venueId}
    @GetMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getVenue(
        @PathVariable("venueId") Long venueId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/venue-requests
    @PostMapping("/venue-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createVenueTicket(
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/venue-requests?mine=true/false&status=PENDING
    @GetMapping("/venue-requests")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getVenueTickets(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(value = "status", required = false) ApprovalStatus status,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/venue-requests/{requestId}
    @GetMapping("/venue-requests/{requestId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getVenueTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/venue-requests/{requestId}/approve
    @PostMapping("/venue-requests/{requestId}/approve")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto approveVenueTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: POST /api/venue-requests/{requestId}/reject
    @PostMapping("/venue-requests/{requestId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectVenueTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
    }

    // TODO: PATCH /api/venues/{venueId}
    @PatchMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateApprovedVenue(
        @PathVariable("venueId") Long venueId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: DELETE /api/venues/{venueId}
    @DeleteMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVenue(
        @PathVariable("venueId") Long venueId,
        HttpServletRequest request
    ) {
    }
}
