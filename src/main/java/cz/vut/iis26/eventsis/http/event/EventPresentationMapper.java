package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.event.*;

import java.util.List;

public interface EventPresentationMapper {

    List<GetApprovedEventResponseDto> toGetApprovedResponseList(List<ApprovedEventModel> models);

    GetApprovedEventResponseDto toGetApprovedResponse(ApprovedEventModel model);

    CreateEventFeeArgs toCreateFeeArgs(CreateEventFeeRequestDto dto);

    List<CreateEventFeeArgs> toCreateFeeArgsList(List<CreateEventFeeRequestDto> dto);

    CreateEventArgs toCreateArgs(CreateEventRequestDto dto);

    CreatedEventFeeResponseDto toCreatedFeeResponse(CreatedEventFeeModel model);

    List<CreatedEventFeeResponseDto> toCreatedFeeResponseList(
        List<CreatedEventFeeModel> models
    );

    CreatedEventResponseDto toCreatedResponse(CreatedEventModel model);
}
