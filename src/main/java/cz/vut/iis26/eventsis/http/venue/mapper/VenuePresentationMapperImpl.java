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
