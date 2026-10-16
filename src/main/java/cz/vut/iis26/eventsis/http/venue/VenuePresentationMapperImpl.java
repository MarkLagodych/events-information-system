package cz.vut.iis26.eventsis.http.venue;

import cz.vut.iis26.eventsis.domain.venue.ApprovedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.CreateVenueArgs;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class VenuePresentationMapperImpl implements VenuePresentationMapper {

    @Override
    public ApprovedVenueResponseDto toApprovedResponse(
        ApprovedVenueModel model
    ) {
        return new ApprovedVenueResponseDto(
            model.getId(),
            model.getName(),
            model.getAddress(),
            model.getDescription(),
            model.getStatus(),
            model.getProposedById(),
            model.getReviewedById()
        );
    }

    @Override
    public List<ApprovedVenueResponseDto> toApprovedResponseList(
        List<ApprovedVenueModel> models
    ) {
        return models
            .stream()
            .map(this::toApprovedResponse)
            .toList();
    }

    @Override
    public CreateVenueArgs toCreateArgs(CreateVenueRequestDto dto) {
        return new CreateVenueArgs(
            dto.getName(),
            dto.getAddress(),
            dto.getDescription()
        );
    }

    @Override
    public CreatedVenueResponseDto toCreatedResponse(CreatedVenueModel model) {
        return new CreatedVenueResponseDto(
            model.getId(),
            model.getName(),
            model.getAddress(),
            model.getDescription(),
            model.getStatus(),
            model.getProposedById()
        );
    }

    @Override
    public GetVenueResponseDto toGetResponse(VenueModel model) {
        return new GetVenueResponseDto(
            model.getId(),
            model.getName(),
            model.getAddress(),
            model.getDescription(),
            model.getStatus(),
            model.getRejectionReason(),
            model.getProposedById(),
            model.getReviewedById()
        );
    }

    @Override
    public List<GetVenueResponseDto> toGetResponseList(List<VenueModel> models) {
        return models
            .stream()
            .map(this::toGetResponse)
            .toList();
    }
}
