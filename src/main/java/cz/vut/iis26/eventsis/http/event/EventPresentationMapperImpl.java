package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.event.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class EventPresentationMapperImpl implements EventPresentationMapper {


    @Override
    public List<GetApprovedEventResponseDto> toGetApprovedResponseList(
        List<ApprovedEventModel> models
    ) {
        return models
            .stream()
            .map(this::toGetApprovedResponse)
            .toList();
    }

    @Override
    public GetApprovedEventResponseDto toGetApprovedResponse(
        ApprovedEventModel model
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
}
