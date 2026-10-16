package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.venue.ApprovedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.CreateVenueArgs;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;

import java.util.List;

public interface VenuePresentationMapper {

    ApprovedVenueResponseDto toApprovedResponse(ApprovedVenueModel model);

    List<ApprovedVenueResponseDto> toApprovedResponseList(List<ApprovedVenueModel> models);

    CreateVenueArgs toCreateArgs(CreateVenueRequestDto dto);

    CreatedVenueResponseDto toCreatedResponse(CreatedVenueModel model);

    GetVenueResponseDto toGetResponse(VenueModel model);

    List<GetVenueResponseDto> toGetResponseList(List<VenueModel> models);
}
