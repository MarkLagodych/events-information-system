package cz.vut.iis26.eventsis.http.venue.mapper;

import cz.vut.iis26.eventsis.domain.venue.*;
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

import java.util.List;

public interface VenuePresentationMapper {

    ApprovedVenueResponseDto toApprovedResponse(ApprovedVenueModel model);

    List<ApprovedVenueResponseDto> toApprovedResponseList(List<ApprovedVenueModel> models);

    CreateVenueArgs toCreateArgs(CreateVenueRequestDto dto);

    CreatedVenueResponseDto toCreatedResponse(CreatedVenueModel model);

    GetVenueResponseDto toGetResponse(VenueModel model);

    List<GetVenueResponseDto> toGetResponseList(List<VenueModel> models);

    RejectVenueArgs toRejectArgs(Long id, RejectVenueRequestDto dto);

    PatchVenueArgs toPatchArgs(Long id, PatchVenueRequestDto dto);

    PatchedVenueResponseDto toPatchedResponse(PatchedVenueModel model);
}
