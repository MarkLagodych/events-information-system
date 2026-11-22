package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.event.*;
import cz.vut.iis26.eventsis.domain.event.args.ApproveEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.PatchEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.args.RejectEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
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
    public List<ApprovedEventModel> findAllApproved() {
        return jpaRepository.findByStatus(ApprovalStatus.APPROVED).stream()
            .map(mapper::toDomainApproved)
            .toList();
    }

    @Override
    public List<GetEventModel> findAll() {
        return jpaRepository.findAll().stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<GetEventModel> findAllByProposedById(UUID proposedById) {
        return jpaRepository.findByOrganizerId(proposedById)
            .stream()
            .map(mapper::toDomain)
            .toList();
    }

    @Override
    public List<GetEventModel> findAllByStatus(ApprovalStatus status) {
        return jpaRepository.findByStatus(status).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<ApprovedEventModel> findAllApprovedByCategoryIds(
        Set<Long> categoryIds
    ) {
        return jpaRepository
            .findByStatusAndCategoryIdIn(
                ApprovalStatus.APPROVED,
                categoryIds
            )
            .stream()
            .map(mapper::toDomainApproved)
            .toList();
    }

    @Override
    public List<GetEventModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status) {
        return jpaRepository.findByOrganizerIdAndStatus(proposedById, status)
            .stream()
            .map(mapper::toDomain)
            .toList();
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
