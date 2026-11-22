package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.event.*;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventFeeRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventFeeRepositoryArgs;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
public class PersistentEventMapper {
    GetEventFeeModel toDomain(EventFeeEntity entity) {
        return new GetEventFeeModel(entity.getId(), entity.getName(), entity.getPrice());
    }

    ApprovedEventFeeModel toDomainApproved(EventFeeEntity entity) {
        return new ApprovedEventFeeModel(entity.getId(), entity.getName(), entity.getPrice());
    }

    CreatedEventFeeModel toDomainCreated(EventFeeEntity entity) {
        return new CreatedEventFeeModel(entity.getId(), entity.getName(), entity.getPrice());
    }

    PatchedEventFeeModel toDomainPatched(EventFeeEntity entity) {
        return new PatchedEventFeeModel(entity.getId(), entity.getName(), entity.getPrice());
    }

    EventFeeEntity fromGetFeeModel(GetEventFeeModel model) {
        return new EventFeeEntity(model.getName(), model.getPrice());
    }

    EventFeeEntity fromCreateFeeArgs(CreateEventFeeRepositoryArgs args) {
        return new EventFeeEntity(args.getName(), args.getPrice());
    }

    EventFeeEntity fromPatchFeeArgs(PatchEventFeeRepositoryArgs model) {
        return new EventFeeEntity(model.getName(), model.getPrice());
    }

    GetEventModel toDomain(EventEntity entity) {
        return new GetEventModel(
            entity.getId(),
            entity.getTitle(),
            entity.getDescription(),
            entity.getStartsAt(),
            entity.getEndsAt(),
            entity.getCapacity(),
            entity.isAdvancePaymentRequired(),
            entity.getStatus(),
            entity.getRejectionReason(),
            entity.getFees().stream().map(this::toDomain).toList(),
            entity.getOrganizerId(),
            entity.getCategoryId(),
            entity.getVenueId(),
            entity.getReviewedById());
    }

    ApprovedEventModel toDomainApproved(EventEntity entity) {
        return new ApprovedEventModel(
            entity.getId(),
            entity.getTitle(),
            entity.getDescription(),
            entity.getStartsAt(),
            entity.getEndsAt(),
            entity.getCapacity(),
            entity.isAdvancePaymentRequired(),
            entity.getStatus(),
            entity.getFees().stream().map(this::toDomainApproved).toList(),
            entity.getOrganizerId(),
            entity.getCategoryId(),
            entity.getVenueId());
    }

    CreatedEventModel toDomainCreated(EventEntity entity) {
        return new CreatedEventModel(
            entity.getId(),
            entity.getTitle(),
            entity.getDescription(),
            entity.getStartsAt(),
            entity.getEndsAt(),
            entity.getCapacity(),
            entity.isAdvancePaymentRequired(),
            entity.getStatus(),
            entity.getFees().stream().map(this::toDomainCreated).toList(),
            entity.getOrganizerId(),
            entity.getCategoryId(),
            entity.getVenueId());
    }

    PatchedEventModel toDomainPatched(EventEntity entity) {
        return new PatchedEventModel(
            entity.getId(),
            entity.getTitle(),
            entity.getDescription(),
            entity.getStartsAt(),
            entity.getEndsAt(),
            entity.getCapacity(),
            entity.isAdvancePaymentRequired(),
            entity.getStatus(),
            entity.getRejectionReason(),
            entity.getFees().stream().map(this::toDomainPatched).toList(),
            entity.getOrganizerId(),
            entity.getCategoryId(),
            entity.getVenueId(),
            entity.getReviewedById());
    }

    EventEntity fromGetModel(GetEventModel model) {
        return new EventEntity(
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getCategoryId(),
            model.getVenueId(),
            model.getOrganizerId(),
            model.getFees().stream().map(this::fromGetFeeModel).toList(),
            model.getReviewedById(),
            model.getStatus(),
            model.getRejectionReason()
        );
    }

    EventEntity fromCreateArgs(CreateEventRepositoryArgs model) {
        return new EventEntity(
            model.getTitle(),
            model.getDescription(),
            model.getStartsAt(),
            model.getEndsAt(),
            model.getCapacity(),
            model.isAdvancePaymentRequired(),
            model.getCategoryId(),
            model.getVenueId(),
            model.getOrganizerId(),
            new ArrayList<>());
    }
}
