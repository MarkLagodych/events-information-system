package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.event.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class EventPresentationMapperImpl implements EventPresentationMapper {

    @Override
    public GetApprovedEventFeeResponseDto toGetApprovedFeeResponse(
        GetApprovedEventFeeModel model
    ) {
        return new GetApprovedEventFeeResponseDto(
            model.getId(),
            model.getName(),
            model.getPrice()
        );
    }

    @Override
    public List<GetApprovedEventFeeResponseDto> toGetApprovedFeeResponseList(
        List<GetApprovedEventFeeModel> models
    ) {
        return models
            .stream()
            .map(this::toGetApprovedFeeResponse)
            .toList();
    }

    @Override
    public List<GetApprovedEventResponseDto> toGetApprovedResponseList(
        List<GetApprovedEventModel> models
    ) {
        return models
            .stream()
            .map(this::toGetApprovedResponse)
            .toList();
    }

    @Override
    public GetApprovedEventResponseDto toGetApprovedResponse(
        GetApprovedEventModel model
    ) {
        return new GetApprovedEventResponseDto(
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
            this.toCreateFeeArgsList(dto.getFees()),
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
}
