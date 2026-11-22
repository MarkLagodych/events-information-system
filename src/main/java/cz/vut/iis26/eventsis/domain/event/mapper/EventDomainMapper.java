package cz.vut.iis26.eventsis.domain.event.mapper;

import cz.vut.iis26.eventsis.domain.event.args.PatchEventArgs;
import cz.vut.iis26.eventsis.domain.event.args.*;

import java.util.List;
import java.util.UUID;

public interface EventDomainMapper {

    CreateEventFeeRepositoryArgs toCreateEventFeeRepositoryArgs(
        CreateEventFeeArgs args);

    CreateEventRepositoryArgs toCreateRepositoryArgs(
        CreateEventArgs args, UUID organizerId);

    RejectEventRepositoryArgs toRejectRepositoryArgs(
        RejectEventArgs args, UUID reviewedById);

    PatchEventFeeRepositoryArgs toPatchFeeRepositoryArgs(PatchEventFeeArgs args);

    List<PatchEventFeeRepositoryArgs> toPatchFeeRepositoryArgsList(
        List<PatchEventFeeArgs> args);

    PatchEventRepositoryArgs toPatchRepositoryArgs(
        PatchEventArgs args, boolean resetApproval);
}
