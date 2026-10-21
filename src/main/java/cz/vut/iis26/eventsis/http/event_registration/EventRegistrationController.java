package cz.vut.iis26.eventsis.http.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationService;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class EventRegistrationController {

    private final EventRegistrationService service;
    private final EventRegistrationPresentationMapper mapper;

    public EventRegistrationController(
        EventRegistrationService service,
        EventRegistrationPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @PostMapping("/event-registration/{eventId}/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto registerToEvent(
        @Valid @RequestBody CreateEventRegistrationRequestDto dto,
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        CreatedEventRegistrationResponseDto response =
            mapper.toCreateResponse(service.saveEventRegistration(
                new CreateEventRegistrationArgs(eventId, dto.getEventFeeId())
            ));

        return new GlobalCreatedDto(
            "User registered successfully",
            response,
            request.getRequestURI()
        );
    }

    // TODO: GET /api/event-registrations?mine=true/false&status=APPROVED/REJECTED/PENDING
    @GetMapping("/event-registrations")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllEventRegistrations(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(value = "status", required = false) ApprovalStatus status,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: GET /api/event-registrations/{registrationId}
    @GetMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventRegistrationDetails(
        @PathVariable("registrationId") Long registrationId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: PATCH /api/event-registrations/{registrationId}
    @PatchMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateEventRegistration(
        @PathVariable("registrationId") Long registrationId,
        HttpServletRequest request
    ) {
        return null;
    }

    // TODO: DELETE /api/event-registrations/{registrationId}
    @DeleteMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEventRegistration(
        @PathVariable("registrationId") Long registrationId,
        HttpServletRequest request
    ) {
    }
}
