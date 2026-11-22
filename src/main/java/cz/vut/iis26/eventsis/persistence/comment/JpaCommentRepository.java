package cz.vut.iis26.eventsis.persistence.comment;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaCommentRepository extends JpaRepository<CommentEntity, Long> {

    List<CommentEntity> findByEventId(Long eventId);

    boolean existsByEventId(Long eventId);
}
