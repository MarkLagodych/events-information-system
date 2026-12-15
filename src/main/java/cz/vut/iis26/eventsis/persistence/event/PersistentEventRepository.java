package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.event.ApprovedEventModel;
import cz.vut.iis26.eventsis.domain.event.CreatedEventModel;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.event.PatchedEventModel;
import cz.vut.iis26.eventsis.domain.event.args.ApproveEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.RejectEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
public class PersistentEventRepository implements EventRepository {

    private final JpaEventRepository jpaRepository;
    private final PersistentEventMapper mapper;

    public PersistentEventRepository(
        JpaEventRepository jpaRepository, PersistentEventMapper mapper) {
        this.jpaRepository = jpaRepository;
        this.mapper = mapper;
    }

    @Override
    public Page<ApprovedEventModel> findAllApproved(Pageable pageable) {
        return jpaRepository
            .findByStatus(ApprovalStatus.APPROVED, pageable)
            .map(mapper::toDomainApproved);
    }

    @Override
    public Page<GetEventModel> findAll(Pageable pageable) {
        return jpaRepository
            .findAll(pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<GetEventModel> findAllByProposedById(UUID proposedById, Pageable pageable) {
        return jpaRepository
            .findByOrganizerId(proposedById, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<GetEventModel> findAllByStatus(ApprovalStatus status, Pageable pageable) {
        return jpaRepository
            .findByStatus(status, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<ApprovedEventModel> findAllApprovedByCategoryIds(
        Set<Long> categoryIds,
        Pageable pageable
    ) {
        return jpaRepository
            .findByStatusAndCategoryIdIn(
                ApprovalStatus.APPROVED,
                categoryIds,
                pageable
            )
            .map(mapper::toDomainApproved);
    }

    @Override
    public Page<GetEventModel> findAllByProposedByIdAndStatus(
        UUID proposedById,
        ApprovalStatus status,
        Pageable pageable
    ) {
        return jpaRepository
            .findByOrganizerIdAndStatus(proposedById, status, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Optional<GetEventModel> findById(Long id) {
        return jpaRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<GetEventModel> findByIdForUpdate(Long id) {
        return jpaRepository
            .findByIdForUpdate(id)
            .map(mapper::toDomain);
    }

    @Override
    public Optional<ApprovedEventModel> findApprovedById(Long id) {
        return jpaRepository
            .findById(id)
            .filter(entity -> entity.getStatus() == ApprovalStatus.APPROVED)
            .map(mapper::toDomainApproved);
    }

    @Override
    public CreatedEventModel save(CreateEventRepositoryArgs args) {
        var entity = mapper.fromCreateArgs(args);

        args.getFees().stream()
            .map(mapper::fromCreateFeeArgs)
            .forEach(entity::addFee);

        var savedEntity = jpaRepository.saveAndFlush(entity);

        return mapper.toDomainCreated(savedEntity);
    }

    @Override
    public ApprovedEventModel approve(ApproveEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));
        entity.review(ApprovalStatus.APPROVED, args.getReviewedById());
        var updatedEntity = jpaRepository.save(entity);
        return mapper.toDomainApproved(updatedEntity);
    }

    @Override
    public void reject(RejectEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));
        entity.reject(args.getRejectionReason(), args.getReviewedById());
        jpaRepository.save(entity);
    }

    @Override
    public PatchedEventModel patch(PatchEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Event with id: '" + args.getId() + "' was not found."
            ));
        entity.patch(
            args.getTitle(),
            args.getDescription(),
            args.getStartsAt(),
            args.getEndsAt(),
            args.getCapacity(),
            args.isRemoveCapacity(),
            args.getAdvancePaymentRequired(),
            args.getStatus(),
            args.getRejectionReason(),
            args.getFees() == null
                ? null
                : args.getFees()
                .stream()
                .map(mapper::fromPatchFeeArgs)
                .collect(Collectors.toCollection(ArrayList::new)),
            args.getCategoryId(),
            args.getVenueId());

        if (args.isResetApproval()) {
            entity.requestApproval();
        }

        var updatedEntity = jpaRepository.saveAndFlush(entity);
        return mapper.toDomainPatched(updatedEntity);
    }

    @Override
    public void removeById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsById(Long id) {
        return jpaRepository.existsById(id);
    }

    @Override
    public boolean existsByVenueId(Long venueId) {
        return jpaRepository.existsByVenueId(venueId);
    }

    @Override
    public boolean existsByCategoryId(Long categoryId) {
        return jpaRepository.existsByCategoryId(categoryId);
    }

    @Override
    public boolean existsFeeById(Long eventId, Long feeId) {
        Optional<EventEntity> optionalEvent = jpaRepository.findById(eventId);
        if (optionalEvent.isEmpty()) {
            return false;
        }

        EventEntity entity = optionalEvent.get();
        return entity.getFees()
            .stream()
            .anyMatch(fee -> fee.getId().equals(feeId));
    }
}
