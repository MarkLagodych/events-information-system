package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.venue.*;
import cz.vut.iis26.eventsis.domain.venue.args.ApproveVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.CreateVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.PatchVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.args.RejectVenueRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
public class PersistentVenueRepository implements VenueRepository {

    private final JpaVenueRepository jpaVenueRepository;
    private final PersistentVenueMapper mapper;

    public PersistentVenueRepository(
        JpaVenueRepository jpaVenueRepository, PersistentVenueMapper mapper) {
        this.jpaVenueRepository = jpaVenueRepository;
        this.mapper = mapper;
    }

    @Override
    public Page<ApprovedVenueModel> findAllApproved(Pageable pageable) {
        return jpaVenueRepository
            .findByStatus(ApprovalStatus.APPROVED, pageable)
            .map(mapper::toDomainApproved);
    }

    @Override
    public Page<VenueModel> findAll(Pageable pageable) {
        return jpaVenueRepository
            .findAll(pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<VenueModel> findAllByProposedById(UUID proposedById, Pageable pageable) {
        return jpaVenueRepository
            .findByProposedById(proposedById, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<VenueModel> findAllByStatus(ApprovalStatus status, Pageable pageable) {
        return jpaVenueRepository
            .findByStatus(status, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Page<VenueModel> findAllByProposedByIdAndStatus(
        UUID proposedById, ApprovalStatus status, Pageable pageable) {
        return jpaVenueRepository
            .findByProposedByIdAndStatus(proposedById, status, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Optional<VenueModel> findById(Long id) {
        return jpaVenueRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<VenueModel> findByIdForUpdate(Long id) {
        return jpaVenueRepository.findByIdForUpdate(id)
            .map(mapper::toDomain);
    }

    @Override
    public Optional<ApprovedVenueModel> findApprovedById(Long id) {
        return jpaVenueRepository
            .findById(id)
            .map(venueEntity ->
                venueEntity.getStatus() == ApprovalStatus.APPROVED
                    ? mapper.toDomainApproved(venueEntity)
                    : null
            );
    }

    @Override
    public CreatedVenueModel save(CreateVenueRepositoryArgs args) {
        VenueEntity entity = mapper.toEntity(args);
        VenueEntity savedEntity = jpaVenueRepository.save(entity);
        return mapper.toDomainCreated(savedEntity);
    }

    @Override
    public ApprovedVenueModel approve(ApproveVenueRepositoryArgs args) {
        Optional<VenueEntity> optionalEntity = jpaVenueRepository.findById(args.getId());
        if (optionalEntity.isEmpty()) {
            throw new ResourceNotFoundException("Venue with id " + args.getId() + " not found");
        }
        VenueEntity entity = optionalEntity.get();
        entity.review(ApprovalStatus.APPROVED, args.getReviewedById());
        VenueEntity savedEntity = jpaVenueRepository.save(entity);
        return mapper.toDomainApproved(savedEntity);
    }

    @Override
    public void reject(RejectVenueRepositoryArgs args) {
        Optional<VenueEntity> optionalEntity = jpaVenueRepository.findById(args.getId());
        if (optionalEntity.isEmpty()) {
            throw new ResourceNotFoundException("Venue with id " + args.getId() + " not found");
        }
        VenueEntity entity = optionalEntity.get();
        entity.reject(args.getRejectionReason(), args.getReviewedById());
        jpaVenueRepository.save(entity);
    }

    @Override
    public PatchedVenueModel patch(PatchVenueRepositoryArgs args) {
        Optional<VenueEntity> optionalEntity = jpaVenueRepository.findById(args.getId());
        if (optionalEntity.isEmpty()) {
            throw new ResourceNotFoundException("Venue with id " + args.getId() + " not found");
        }
        VenueEntity entity = optionalEntity.get();
        entity.patch(
            args.getName(),
            args.getAddress(),
            args.getDescription(),
            args.getStatus(),
            args.getRejectionReason());
        VenueEntity savedEntity = jpaVenueRepository.save(entity);
        return mapper.toDomainPatched(savedEntity);
    }

    @Override
    public void removeById(Long id) {
        jpaVenueRepository.deleteById(id);
    }
}
