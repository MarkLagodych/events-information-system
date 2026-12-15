package cz.vut.iis26.eventsis.http.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.EventRegistrationService;
import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationArgs;
import cz.vut.iis26.eventsis.http.event_registration.dto.request.CreateEventRegistrationRequestDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.ConfirmEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.CreatedEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.GetEventRegistrationCountResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.dto.response.GetEventRegistrationResponseDto;
import cz.vut.iis26.eventsis.http.event_registration.mapper.EventRegistrationPresentationMapper;
import cz.vut.iis26.eventsis.http.shared.HttpUtils;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    @GetMapping("/event-registrations/pending-payments")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getPendingPayments(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        HttpServletRequest request
    ) {
        Pageable pageable = HttpUtils.createPageable(page, size, "id", "id", true, "id");
        return new GlobalOkDto(
            "Pending payments retrieved successfully",
            service.getPendingPayments(pageable),
            request.getRequestURI()
        );
    }

    @GetMapping("/events/{eventId}/registrations/count")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventRegistrationCount(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "Event registration count retrieved successfully",
            new GetEventRegistrationCountResponseDto(
                service.getEventRegistrationCount(eventId)
            ),
            request.getRequestURI()
        );
    }

    @PostMapping("/events/{eventId}/registrations")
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

    @GetMapping("/event-registrations")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllEventRegistrations(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "event.startsAt") String primarySortBy,
        @RequestParam(defaultValue = "user.login") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "registeredAt", "paymentConfirmedAt",
            "event.startsAt", "event.endsAt", "event.title",
            "user.login"
        );

        Page<GetEventRegistrationResponseDto> response =
            mapper.toGetResponseList(
                service.getUserOrAllEventRegistrations(mine, pageable)
            );

        return new GlobalOkDto(
            "Event registrations retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/events/{eventId}/registrations")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventRegistrations(
        @PathVariable("eventId") Long eventId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "event.startsAt") String primarySortBy,
        @RequestParam(defaultValue = "user.login") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "registeredAt", "paymentConfirmedAt",
            "event.startsAt", "event.endsAt", "event.title",
            "user.login"
        );

        Page<GetEventRegistrationResponseDto> response =
            mapper.toGetResponseList(
                service.getEventRegistrations(eventId, pageable)
            );

        return new GlobalOkDto(
            "Event registrations retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventRegistrationDetails(
        @PathVariable("registrationId") Long registrationId,
        HttpServletRequest request
    ) {
        GetEventRegistrationResponseDto response =
            mapper.toGetResponse(service.getEventRegistrationDetails(registrationId));

        return new GlobalOkDto(
            "Event registration data retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PatchMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateEventRegistration(
        @PathVariable("registrationId") Long registrationId,
        HttpServletRequest request
    ) {
        ConfirmEventRegistrationResponseDto response =
            mapper.toConfirmResponse(service.confirmPayment(registrationId));

        return new GlobalOkDto(
            "Registration updated successfully",
            response,
            request.getRequestURI()
        );
    }

    @DeleteMapping("/event-registrations/{registrationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEventRegistration(
        @PathVariable("registrationId") Long registrationId
    ) {
        service.cancelEventRegistration(registrationId);
    }
}
