package cz.vut.iis26.eventsis.http.venue.mapper;

import cz.vut.iis26.eventsis.domain.venue.ApprovedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.PatchedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueArgs;
import cz.vut.iis26.eventsis.domain.venue.args.PatchVenueArgs;
import cz.vut.iis26.eventsis.domain.venue.args.RejectVenueArgs;
import cz.vut.iis26.eventsis.http.venue.dto.request.CreateVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.request.PatchVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.request.RejectVenueRequestDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.ApprovedVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.CreatedVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.GetVenueResponseDto;
import cz.vut.iis26.eventsis.http.venue.dto.response.PatchedVenueResponseDto;
import org.springframework.data.domain.Page;

public interface VenuePresentationMapper {

    ApprovedVenueResponseDto toApprovedResponse(ApprovedVenueModel model);

    Page<ApprovedVenueResponseDto> toApprovedResponseList(Page<ApprovedVenueModel> models);

    CreateVenueArgs toCreateArgs(CreateVenueRequestDto dto);

    CreatedVenueResponseDto toCreatedResponse(CreatedVenueModel model);

    GetVenueResponseDto toGetResponse(VenueModel model);

    Page<GetVenueResponseDto> toGetResponseList(Page<VenueModel> models);

    RejectVenueArgs toRejectArgs(Long id, RejectVenueRequestDto dto);

    PatchVenueArgs toPatchArgs(Long id, PatchVenueRequestDto dto);

    PatchedVenueResponseDto toPatchedResponse(PatchedVenueModel model);
}
