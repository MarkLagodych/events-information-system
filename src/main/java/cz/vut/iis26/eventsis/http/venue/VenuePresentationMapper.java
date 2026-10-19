package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.venue.*;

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
