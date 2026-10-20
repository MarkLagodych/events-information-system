package cz.vut.iis26.eventsis.domain.event;

import org.springframework.stereotype.Component;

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
            args.getFees()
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
}
