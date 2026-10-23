package cz.vut.iis26.eventsis.persistence.event;

import cz.vut.iis26.eventsis.domain.event.ApproveEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.ApprovedEventModel;
import cz.vut.iis26.eventsis.domain.event.CreateEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.CreatedEventModel;
import cz.vut.iis26.eventsis.domain.event.EventRepository;
import cz.vut.iis26.eventsis.domain.event.GetEventModel;
import cz.vut.iis26.eventsis.domain.event.PatchEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.event.PatchedEventModel;
import cz.vut.iis26.eventsis.domain.event.RejectEventRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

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
        return jpaRepository.findByProposedById(proposedById).stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Override
    public List<GetEventModel> findAllByStatus(ApprovalStatus status) {
        return jpaRepository.findByStatus(status).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<GetEventModel> findAllByProposedByIdAndStatus(
            UUID proposedById, ApprovalStatus status) {
        return jpaRepository.findByProposedByIdAndStatus(proposedById, status).stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Override
    public Optional<GetEventModel> findById(Long id) {
        return jpaRepository.findById(id).map(mapper::toDomain);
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
        var entity = mapper.toEntity(args);

        var savedEntity = jpaRepository.save(entity);
        savedEntity.setFees(
                args.getFees().stream()
                        .map(fee -> mapper.toEntity(fee, savedEntity.getId()))
                        .toList());

        var updatedEntity = jpaRepository.save(savedEntity);

        return mapper.toDomainCreated(updatedEntity);
    }

    @Override
    public ApprovedEventModel approve(ApproveEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId()).orElseThrow();
        entity.review(ApprovalStatus.APPROVED, args.getReviewedById());
        var updatedEntity = jpaRepository.save(entity);
        return mapper.toDomainApproved(updatedEntity);
    }

    @Override
    public void reject(RejectEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId()).orElseThrow();
        entity.reject(args.getRejectionReason(), args.getReviewedById());
        jpaRepository.save(entity);
    }

    @Override
    public PatchedEventModel patch(PatchEventRepositoryArgs args) {
        var entity = jpaRepository.findById(args.getId()).orElseThrow();
        entity.patch(
                args.getTitle(),
                args.getDescription(),
                args.getStartsAt(),
                args.getEndsAt(),
                args.getCapacity(),
                args.isAdvancePaymentRequired(),
                args.getStatus(),
                args.getRejectionReason(),
                args.getFees().stream().map(fee -> mapper.toEntity(fee, entity.getId())).toList(),
                args.getCategoryId(),
                args.getVenueId());

        var updatedEntity = jpaRepository.save(entity);
        return mapper.toDomainPatched(updatedEntity);
    }

    @Override
    public void removeById(Long id) {
        jpaRepository.deleteById(id);
    }
}
