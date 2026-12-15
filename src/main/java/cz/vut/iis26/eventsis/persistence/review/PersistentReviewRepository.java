package cz.vut.iis26.eventsis.persistence.review;

import cz.vut.iis26.eventsis.domain.review.CreatedReviewModel;
import cz.vut.iis26.eventsis.domain.review.GetReviewModel;
import cz.vut.iis26.eventsis.domain.review.PatchedReviewModel;
import cz.vut.iis26.eventsis.domain.review.ReviewRepository;
import cz.vut.iis26.eventsis.domain.review.args.CreateReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.review.args.PatchReviewRepositoryArgs;
import cz.vut.iis26.eventsis.domain.shared.exceptions.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
public class PersistentReviewRepository implements ReviewRepository {
    private final JpaReviewRepository jpaRepo;
    private final PersistentReviewMapper mapper;

    public PersistentReviewRepository(
            JpaReviewRepository jpaReviewRepository,
            PersistentReviewMapper persistentReviewMapper) {
        this.jpaRepo = jpaReviewRepository;
        this.mapper = persistentReviewMapper;
    }

    @Override
    public Optional<GetReviewModel> findById(Long id) {
        return jpaRepo.findById(id).map(mapper::toDomain);
    }

    @Override
    public Page<GetReviewModel> findByEventId(Long eventId, Pageable pageable) {
        return jpaRepo
            .findByEventId(eventId, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public Optional<Double> findAverageRatingByEventId(Long eventId) {
        return jpaRepo.findAverageRatingByEventId(eventId);
    }

    @Override
    public CreatedReviewModel save(CreateReviewRepositoryArgs args) {
        ReviewEntity entity = mapper.toEntity(args);
        ReviewEntity savedEntity = jpaRepo.save(entity);
        return mapper.toDomainCreated(savedEntity);
    }

    @Override
    public PatchedReviewModel patch(PatchReviewRepositoryArgs args) {
        Optional<ReviewEntity> optionalEntity = jpaRepo.findById(args.getId());
        if (optionalEntity.isEmpty()) {
            throw new ResourceNotFoundException("Review with ID " + args.getId() + " not found.");
        }

        ReviewEntity entity = optionalEntity.get();
        entity.patch(args.getRating());
        ReviewEntity updatedEntity = jpaRepo.save(entity);
        return mapper.toDomainPatched(updatedEntity);
    }

    @Override
    public void removeById(Long id) {
        jpaRepo.deleteById(id);
    }

    @Override
    public boolean existsByAuthorIdAndEventId(UUID authorId, Long eventId) {
        return jpaRepo.existsByAuthorIdAndEventId(authorId, eventId);
    }

    @Override
    public boolean existsByEventId(Long eventId) {
        return jpaRepo.existsByEventId(eventId);
    }
}
