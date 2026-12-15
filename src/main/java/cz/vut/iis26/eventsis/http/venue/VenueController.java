package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueService;
import cz.vut.iis26.eventsis.domain.venue.args.GetUserOrAllVenuesArgs;
import cz.vut.iis26.eventsis.http.shared.HttpUtils;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import cz.vut.iis26.eventsis.http.venue.dto.request.CreateVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.request.PatchVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.request.RejectVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.ApprovedVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.CreatedVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.GetVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.PatchedVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.mapper.VenuePresentationMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class VenueController {

    private final VenueService service;
    private final VenuePresentationMapper mapper;

    public VenueController(
        VenueService service,
        VenuePresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/venues")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllApprovedVenues(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "name") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        // TODO: test pagination

        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "name", "address"
        );

        Page<ApprovedVenueResponseDto> response =
            mapper.toApprovedResponseList(service.getAllApproved(pageable));

        return new GlobalOkDto(
            "Approved venues retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getVenue(
        @PathVariable("venueId") Long venueId,
        HttpServletRequest request
    ) {
        ApprovedVenueResponseDto response =
            mapper.toApprovedResponse(service.getApproved(venueId));

        return new GlobalOkDto(
            "Venue retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/venue-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createVenueTicket(
        @Valid @RequestBody CreateVenueRequestDto dto,
        HttpServletRequest request
    ) {
        CreatedVenueModel model =
            service.createVenueTicket(mapper.toCreateArgs(dto));
        CreatedVenueResponseDto response = mapper.toCreatedResponse(model);

        return new GlobalCreatedDto(
            "Venue ticket created successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/venue-requests")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllVenues(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(value = "status", required = false) ApprovalStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "name") String primarySortBy,
        @RequestParam(defaultValue = "id") String secondarySortBy,
        @RequestParam(defaultValue = "true") boolean ascending,
        HttpServletRequest request
    ) {
        // TODO: test pagination
        Pageable pageable = HttpUtils.createPageable(
            page, size, primarySortBy, secondarySortBy, ascending,
            "id", "name", "address"
        );

        Page<GetVenueResponseDto> response = mapper.toGetResponseList(
            service.getUserOrAll(new GetUserOrAllVenuesArgs(mine, status), pageable)
        );

        return new GlobalOkDto(
            "Venues retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @GetMapping("/venue-requests/{requestId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getVenueTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        GetVenueResponseDto response = mapper.toGetResponse(
            service.getVenue(requestId)
        );

        return new GlobalOkDto(
            "Venue retrieved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/venue-requests/{requestId}/approve")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto approveVenueTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        ApprovedVenueResponseDto response =
            mapper.toApprovedResponse(service.approveVenue(requestId));

        return new GlobalOkDto(
            "Venue approved successfully",
            response,
            request.getRequestURI()
        );
    }

    @PostMapping("/venue-requests/{requestId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectVenueTicket(
        @Valid @RequestBody RejectVenueRequestDto dto,
        @PathVariable("requestId") Long requestId
    ) {
        service.rejectVenue(mapper.toRejectArgs(requestId, dto));
    }

    @PatchMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateApprovedVenue(
        @Valid @RequestBody PatchVenueRequestDto dto,
        @PathVariable("venueId") Long venueId,
        HttpServletRequest request
    ) {
        PatchedVenueResponseDto response = mapper.toPatchedResponse(
            service.patchVenue(
                mapper.toPatchArgs(venueId, dto)
            )
        );

        return new GlobalOkDto(
            "Venue updated successfully",
            response,
            request.getRequestURI()
        );
    }

    @DeleteMapping("/venues/{venueId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVenue(@PathVariable("venueId") Long venueId) {
        service.deleteVenue(venueId);
    }
}
