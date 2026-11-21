package cz.vut.iis26.eventsis.persistence.venue;

import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import cz.vut.iis26.eventsis.domain.venue.ApproveVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.ApprovedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.CreateVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.CreatedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.PatchVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.PatchedVenueModel;
import cz.vut.iis26.eventsis.domain.venue.RejectVenueRepositoryArgs;
import cz.vut.iis26.eventsis.domain.venue.VenueModel;
import cz.vut.iis26.eventsis.domain.venue.VenueRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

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
    public List<ApprovedVenueModel> findAllApproved() {
        return jpaVenueRepository.findByStatus(ApprovalStatus.APPROVED).stream()
                .map(mapper::toDomainApproved)
                .toList();
    }

    @Override
    public List<VenueModel> findAll() {
        return jpaVenueRepository.findAll().stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<VenueModel> findAllByProposedById(UUID proposedById) {
        return jpaVenueRepository.findByProposedById(proposedById).stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Override
    public List<VenueModel> findAllByStatus(ApprovalStatus status) {
        return jpaVenueRepository.findByStatus(status).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<VenueModel> findAllByProposedByIdAndStatus(
            UUID proposedById, ApprovalStatus status) {
        return jpaVenueRepository.findByProposedByIdAndStatus(proposedById, status).stream()
                .map(mapper::toDomain)
                .toList();
    }

    @Override
    public Optional<VenueModel> findById(Long id) {
        return jpaVenueRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<ApprovedVenueModel> findApprovedById(Long id) {
        return jpaVenueRepository
                .findById(id)
                .map(
                        venueEntity ->
                                venueEntity.getStatus() == ApprovalStatus.APPROVED
                                        ? mapper.toDomainApproved(venueEntity)
                                        : null);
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
