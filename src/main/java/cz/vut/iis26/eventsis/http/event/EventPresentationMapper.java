package cz.vut.iis26.eventsis.http.event;

import cz.vut.iis26.eventsis.domain.event.*;

import java.util.List;

public interface EventPresentationMapper {

    GetApprovedEventFeeResponseDto toGetApprovedFeeResponse(
        GetApprovedEventFeeModel model);

    List<GetApprovedEventFeeResponseDto> toGetApprovedFeeResponseList(
        List<GetApprovedEventFeeModel> models);

    List<GetApprovedEventResponseDto> toGetApprovedResponseList(
        List<GetApprovedEventModel> models);

    GetApprovedEventResponseDto toGetApprovedResponse(
        GetApprovedEventModel model);

    CreateEventFeeArgs toCreateFeeArgs(CreateEventFeeRequestDto dto);

    List<CreateEventFeeArgs> toCreateFeeArgsList(
        List<CreateEventFeeRequestDto> dto);

    CreateEventArgs toCreateArgs(CreateEventRequestDto dto);

    CreatedEventFeeResponseDto toCreatedFeeResponse(
        CreatedEventFeeModel model);

    List<CreatedEventFeeResponseDto> toCreatedFeeResponseList(
        List<CreatedEventFeeModel> models);

    CreatedEventResponseDto toCreatedResponse(CreatedEventModel model);

    GetEventFeeResponseDto toGetFeeResponse(GetEventFeeModel model);

    List<GetEventFeeResponseDto> toGetFeeResponseList(List<GetEventFeeModel> models);

    GetEventResponseDto toGetResponse(GetEventModel model);

    List<GetEventResponseDto> toGetResponseList(List<GetEventModel> models);
}
