package cz.vut.iis26.eventsis.domain.event.mapper;

import cz.vut.iis26.eventsis.domain.event.args.PatchEventArgs;
import cz.vut.iis26.eventsis.domain.event.args.*;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
public class EventDomainMapperImpl implements EventDomainMapper {

    @Override
    public CreateEventFeeRepositoryArgs toCreateEventFeeRepositoryArgs(
        CreateEventFeeArgs args
    ) {
        return new CreateEventFeeRepositoryArgs(
            args.getName(),
            args.getPrice()
        );
    }

    @Override
    public CreateEventRepositoryArgs toCreateRepositoryArgs(
        CreateEventArgs args,
        UUID organizerId
    ) {
        return new CreateEventRepositoryArgs(
            args.getTitle(),
            args.getDescription(),
            args.getStartsAt(),
            args.getEndsAt(),
            args.getCapacity(),
            args.isAdvancePaymentRequired(),
            args.getFees() == null
                ? List.of()
                : args.getFees()
                .stream()
                .map(this::toCreateEventFeeRepositoryArgs)
                .toList(),
            organizerId,
            args.getCategoryId(),
            args.getVenueId()
        );
    }

    @Override
    public RejectEventRepositoryArgs toRejectRepositoryArgs(
        RejectEventArgs args,
        UUID reviewedById
    ) {
        return new RejectEventRepositoryArgs(
            args.getId(),
            args.getRejectionReason(),
            reviewedById
        );
    }

    @Override
    public PatchEventFeeRepositoryArgs toPatchFeeRepositoryArgs(
        PatchEventFeeArgs args
    ) {
        return new PatchEventFeeRepositoryArgs(
            args.getName(),
            args.getPrice()
        );
    }

    @Override
    public List<PatchEventFeeRepositoryArgs> toPatchFeeRepositoryArgsList(
        List<PatchEventFeeArgs> args
    ) {
        return args
            .stream()
            .map(this::toPatchFeeRepositoryArgs)
            .toList();
    }

    @Override
    public PatchEventRepositoryArgs toPatchRepositoryArgs(
        PatchEventArgs args,
        boolean resetApproval
    ) {
        return new PatchEventRepositoryArgs(
            args.getId(),
            args.getTitle(),
            args.getDescription(),
            args.getStartsAt(),
            args.getEndsAt(),
            args.getCapacity(),
            Boolean.TRUE.equals(args.getRemoveCapacity()),
            args.getAdvancePaymentRequired(),
            args.getStatus(),
            args.getRejectionReason(),
            args.getFees() == null ? null : this.toPatchFeeRepositoryArgsList(args.getFees()),
            args.getCategoryId(),
            args.getVenueId(),
            resetApproval
        );
    }
}
