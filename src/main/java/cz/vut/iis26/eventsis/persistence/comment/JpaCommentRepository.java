package cz.vut.iis26.eventsis.persistence.comment;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaCommentRepository extends JpaRepository<CommentEntity, Long> {

    Page<CommentEntity> findByEventId(Long eventId, Pageable pageable);

    boolean existsByEventId(Long eventId);
}
