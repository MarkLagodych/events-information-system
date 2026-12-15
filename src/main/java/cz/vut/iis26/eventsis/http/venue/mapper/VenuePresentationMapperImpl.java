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
import org.springframework.stereotype.Component;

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
    public Page<ApprovedVenueResponseDto> toApprovedResponseList(
        Page<ApprovedVenueModel> models
    ) {
        return models.map(this::toApprovedResponse);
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
    public Page<GetVenueResponseDto> toGetResponseList(Page<VenueModel> models) {
        return models.map(this::toGetResponse);
    }

    @Override
    public RejectVenueArgs toRejectArgs(Long id, RejectVenueRequestDto dto) {
        return new RejectVenueArgs(
            id,
            dto.getRejectionReason()
        );
    }

    @Override
    public PatchVenueArgs toPatchArgs(Long id, PatchVenueRequestDto dto) {
        return new PatchVenueArgs(
            id,
            dto.getName(),
            dto.getAddress(),
            dto.getDescription(),
            dto.getStatus(),
            dto.getRejectionReason()
        );
    }

    @Override
    public PatchedVenueResponseDto toPatchedResponse(PatchedVenueModel model) {
        return new PatchedVenueResponseDto(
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
}
