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
import org.springframework.data.domain.Page;

import java.util.List;

public interface EventPresentationMapper {

    ApprovedEventFeeResponseDto toGetApprovedFeeResponse(
        ApprovedEventFeeModel model);

    List<ApprovedEventFeeResponseDto> toGetApprovedFeeResponseList(
        List<ApprovedEventFeeModel> models);

    Page<ApprovedEventResponseDto> toGetApprovedResponseList(
        Page<ApprovedEventModel> models);

    ApprovedEventResponseDto toGetApprovedResponse(
        ApprovedEventModel model);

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

    List<GetEventFeeResponseDto> toGetFeeResponseList(
        List<GetEventFeeModel> models);

    GetEventResponseDto toGetResponse(GetEventModel model);

    Page<GetEventResponseDto> toGetResponseList(Page<GetEventModel> models);

    PatchEventFeeArgs toPatchFeeArgs(PatchEventFeeRequestDto dto);

    List<PatchEventFeeArgs> toPatchFeeArgsList(List<PatchEventFeeRequestDto> dto);

    PatchEventArgs toPatchArgs(PatchEventRequestDto dto, Long id);

    PatchedEventFeeResponseDto toPatchFeeResponse(PatchedEventFeeModel model);

    List<PatchedEventFeeResponseDto> toPatchFeeResponseList(
        List<PatchedEventFeeModel> models);

    PatchedEventResponseDto toPatchResponse(PatchedEventModel model);
}
