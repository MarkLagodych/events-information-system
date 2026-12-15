package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.event.EventService;
import cz.vut.iis26.eventsis.domain.event.args.GetUserOrAllEventsArgs;
import cz.vut.iis26.eventsis.domain.event.args.RejectEventArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.event.dto.request.CreateEventRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.request.PatchEventRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.request.RejectEventRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.response.ApprovedEventResponseDto;
import cz.vut.iis26.eventsis.http.event.dto.response.CreatedEventResponseDto;
import cz.vut.iis26.eventsis.http.event.dto.response.GetEventResponseDto;
import cz.vut.iis26.eventsis.http.event.dto.response.PatchedEventResponseDto;
import cz.vut.iis26.eventsis.http.event.mapper.EventPresentationMapper;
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
public class EventController {

    private final EventService service;
    private final EventPresentationMapper mapper;

    public EventController(
        EventService service,
        EventPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/events")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllApprovedEvents(
        @RequestParam(value = "categoryId", required = false) Long categoryId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "title") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        // TODO: test pagination
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "title", "startsAt", "endsAt", "capacity"
        );

        Page<ApprovedEventResponseDto> response =
            mapper.toGetApprovedResponseList(
                service.getAllApproved(categoryId, pageable)
            );

        return new GlobalOkDto(
            "Approved events retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEvent(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        ApprovedEventResponseDto response =
            mapper.toGetApprovedResponse(service.getApprovedById(eventId));

        return new GlobalOkDto(
            "Approved event retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/event-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createEventTicket(
        @Valid @RequestBody CreateEventRequestDto dto,
        HttpServletRequest request
    ) {
        CreatedEventResponseDto response = mapper.toCreatedResponse(
            service.createEventTicket(mapper.toCreateArgs(dto))
        );

        return new GlobalCreatedDto(
            "Event created successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/event-requests")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllEvents(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(value = "status", required = false) ApprovalStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "title") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        // TODO: test pagination
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "title", "startsAt", "endsAt", "capacity"
        );

        Page<GetEventResponseDto> response = mapper.toGetResponseList(
            service.getUserOrAll(new GetUserOrAllEventsArgs(mine, status), pageable)
        );

        return new GlobalOkDto(
            "Event details retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/event-requests/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getEventTicket(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        GetEventResponseDto response =
            mapper.toGetResponse(service.getEventTicket(eventId));

        return new GlobalOkDto(
            "Event ticket retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/event-requests/{eventId}/approve")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto approveEventTicket(
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        ApprovedEventResponseDto response =
            mapper.toGetApprovedResponse(service.approveEvent(eventId));

        return new GlobalOkDto(
            "Event approved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/event-requests/{eventId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectEventTicket(
        @Valid @RequestBody RejectEventRequestDto dto,
        @PathVariable("eventId") Long eventId
    ) {
        service.rejectEvent(new RejectEventArgs(eventId, dto.getRejectionReason()));
    }

    @PatchMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateEvent(
        @Valid @RequestBody PatchEventRequestDto dto,
        @PathVariable("eventId") Long eventId,
        HttpServletRequest request
    ) {
        PatchedEventResponseDto response = mapper.toPatchResponse(
            service.patchEvent(mapper.toPatchArgs(dto, eventId))
        );

        return new GlobalOkDto(
            "Event updated successfully",
            response,
            request.getRequestURI()
        );
    }

    @DeleteMapping("/events/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEvent(@PathVariable("eventId") Long eventId) {
        service.deleteEvent(eventId);
    }
}
