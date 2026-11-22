package cz.vut.iis26.eventsis.http.event.mapper;

import cz.vut.iis26.eventsis.domain.event.*;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventFeeArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventFeeArgs;
import cz.vut.iis26.eventsis.http.event.dto.request.CreateEventFeeRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.request.CreateEventRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.request.PatchEventFeeRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.request.PatchEventRequestDto;
import cz.vut.iis26.eventsis.http.event.dto.response.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class EventPresentationMapperImpl implements EventPresentationMapper {

    @Override
    public ApprovedEventFeeResponseDto toGetApprovedFeeResponse(
        ApprovedEventFeeModel model
    ) {
        return new ApprovedEventFeeResponseDto(
            model.getId(),
            model.getName(),
            model.getPrice()
        );
    }

    @Override
    public List<ApprovedEventFeeResponseDto> toGetApprovedFeeResponseList(
        List<ApprovedEventFeeModel> models
    ) {
        return models
            .stream()
            .map(this::toGetApprovedFeeResponse)
            .toList();
    }

    @Override
    public List<ApprovedEventResponseDto> toGetApprovedResponseList(
        List<ApprovedEventModel> models
    ) {
        return models
            .stream()
            .map(this::toGetApprovedResponse)
            .toList();
    }

    @Override
    public ApprovedEventResponseDto toGetApprovedResponse(
        ApprovedEventModel model
    ) {
        return new ApprovedEventResponseDto(
            model.getId(),
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getStatus(),
            this.toGetApprovedFeeResponseList(model.getFees()),
            model.getOrganizerId(),
            model.getCategoryId(),
            model.getVenueId()
        );
    }

    @Override
    public CreateEventFeeArgs toCreateFeeArgs(CreateEventFeeRequestDto dto) {
        return new CreateEventFeeArgs(
            dto.getName(),
            dto.getPrice()
        );
    }

    @Override
    public List<CreateEventFeeArgs> toCreateFeeArgsList(
        List<CreateEventFeeRequestDto> dto
    ) {
        return dto
            .stream()
            .map(this::toCreateFeeArgs)
            .toList();
    }

    @Override
    public CreateEventArgs toCreateArgs(CreateEventRequestDto dto) {
        return new CreateEventArgs(
            dto.getTitle(),
            dto.getDescription(),
            dto.getStartsAt(),
            dto.getEndsAt(),
            dto.getCapacity(),
            dto.isAdvancePaymentRequired(),
            dto.getFees() == null
                ? List.of()
                : this.toCreateFeeArgsList(dto.getFees()),
            dto.getCategoryId(),
            dto.getVenueId()
        );
    }

    @Override
    public CreatedEventFeeResponseDto toCreatedFeeResponse(
        CreatedEventFeeModel model
    ) {
        return new CreatedEventFeeResponseDto(
            model.getId(),
            model.getName(),
            model.getPrice()
        );
    }

    @Override
    public List<CreatedEventFeeResponseDto> toCreatedFeeResponseList(
        List<CreatedEventFeeModel> models
    ) {
        return models
            .stream()
            .map(this::toCreatedFeeResponse)
            .toList();
    }

    @Override
    public CreatedEventResponseDto toCreatedResponse(CreatedEventModel model) {
        return new CreatedEventResponseDto(
            model.getId(),
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getStatus(),
            this.toCreatedFeeResponseList(model.getFees()),
            model.getOrganizerId(),
            model.getCategoryId(),
            model.getVenueId()
        );
    }

    @Override
    public GetEventFeeResponseDto toGetFeeResponse(GetEventFeeModel model) {
        return new GetEventFeeResponseDto(
            model.getId(),
            model.getName(),
            model.getPrice()
        );
    }

    @Override
    public List<GetEventFeeResponseDto> toGetFeeResponseList(
        List<GetEventFeeModel> models
    ) {
        return models
            .stream()
            .map(this::toGetFeeResponse)
            .toList();
    }

    @Override
    public GetEventResponseDto toGetResponse(GetEventModel model) {
        return new GetEventResponseDto(
            model.getId(),
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getStatus(),
            model.getRejectionReason(),
            this.toGetFeeResponseList(model.getFees()),
            model.getOrganizerId(),
            model.getCategoryId(),
            model.getVenueId(),
            model.getReviewedById()
        );
    }

    @Override
    public List<GetEventResponseDto> toGetResponseList(
        List<GetEventModel> models
    ) {
        return models
            .stream()
            .map(this::toGetResponse)
            .toList();
    }

    @Override
    public PatchEventFeeArgs toPatchFeeArgs(
        PatchEventFeeRequestDto dto
    ) {
        return new PatchEventFeeArgs(
            dto.getName(),
            dto.getPrice()
        );
    }

    @Override
    public List<PatchEventFeeArgs> toPatchFeeArgsList(
        List<PatchEventFeeRequestDto> dto
    ) {
        return dto
            .stream()
            .map(this::toPatchFeeArgs)
            .toList();
    }

    @Override
    public PatchEventArgs toPatchArgs(
        PatchEventRequestDto dto,
        Long id
    ) {
        return new PatchEventArgs(
            id,
            dto.getTitle(),
            dto.getDescription(),
            dto.getStartsAt(),
            dto.getEndsAt(),
            dto.getCapacity(),
            dto.getRemoveCapacity(),
            dto.getAdvancePaymentRequired(),
            dto.getStatus(),
            dto.getRejectionReason(),
            dto.getFees() == null ? null : this.toPatchFeeArgsList(dto.getFees()),
            dto.getCategoryId(),
            dto.getVenueId()
        );
    }

    @Override
    public PatchedEventFeeResponseDto toPatchFeeResponse(
        PatchedEventFeeModel model
    ) {
        return new PatchedEventFeeResponseDto(
            model.getId(),
            model.getName(),
            model.getPrice()
        );
    }

    @Override
    public List<PatchedEventFeeResponseDto> toPatchFeeResponseList(
        List<PatchedEventFeeModel> models
    ) {
        return models
            .stream()
            .map(this::toPatchFeeResponse)
            .toList();
    }

    @Override
    public PatchedEventResponseDto toPatchResponse(
        PatchedEventModel model
    ) {
        return new PatchedEventResponseDto(
            model.getId(),
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getStatus(),
            model.getRejectionReason(),
            this.toPatchFeeResponseList(model.getFees()),
            model.getOrganizerId(),
            model.getCategoryId(),
            model.getVenueId(),
            model.getReviewedById()
        );
    }
}
