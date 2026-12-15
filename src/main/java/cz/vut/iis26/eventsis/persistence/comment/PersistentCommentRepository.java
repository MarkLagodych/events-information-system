package cz.vut.iis26.eventsis.persistence.comment;

import cz.vut.iis26.eventsis.domain.comment.CommentRepository;
import cz.vut.iis26.eventsis.domain.comment.args.CreateCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.CreatedCommentModel;
import cz.vut.iis26.eventsis.domain.comment.GetCommentModel;
import cz.vut.iis26.eventsis.domain.comment.args.PatchCommentRepositoryArgs;
import cz.vut.iis26.eventsis.domain.comment.PatchedCommentModel;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

@Component
public class PersistentCommentRepository implements CommentRepository {

    private final JpaCommentRepository jpaRepo;
    private final PersistentCommentMapper mapper;

    public PersistentCommentRepository(
            JpaCommentRepository jpaRepo, PersistentCommentMapper mapper) {
        this.jpaRepo = jpaRepo;
        this.mapper = mapper;
    }

    @Override
    public Optional<GetCommentModel> findById(Long id) {
        return jpaRepo.findById(id).map(mapper::toDomain);
    }

    @Override
    public Page<GetCommentModel> findAllByEventId(Long eventId, Pageable pageable) {
        return jpaRepo
            .findByEventId(eventId, pageable)
            .map(mapper::toDomain);
    }

    @Override
    public CreatedCommentModel save(CreateCommentRepositoryArgs args) {
        var entity = mapper.toEntity(args, java.time.Instant.now());
        var savedEntity = jpaRepo.save(entity);
        return mapper.toDomainCreated(savedEntity);
    }

    @Override
    public PatchedCommentModel patch(PatchCommentRepositoryArgs args) {
        var entity = jpaRepo.findById(args.getId()).orElseThrow();
        entity.patch(args.getBody());
        var savedEntity = jpaRepo.save(entity);
        return mapper.toDomainPatched(savedEntity);
    }

    @Override
    public void removeById(Long id) {
        jpaRepo.deleteById(id);
    }

    @Override
    public boolean existsByEventId(Long eventId) {
        return jpaRepo.existsByEventId(eventId);
    }
}
