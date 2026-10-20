package cz.vut.iis26.eventsis.domain.event;

import java.util.UUID;

public interface EventDomainMapper {

    CreateEventFeeRepositoryArgs toCreateEventFeeRepositoryArgs(
        CreateEventFeeArgs args);

    CreateEventRepositoryArgs toCreateRepositoryArgs(
        CreateEventArgs args, UUID organizerId);

    RejectEventRepositoryArgs toRejectRepositoryArgs(
        RejectEventArgs args, UUID reviewedById);
}
