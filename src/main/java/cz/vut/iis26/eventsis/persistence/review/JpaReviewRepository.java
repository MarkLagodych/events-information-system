package cz.vut.iis26.eventsis.persistence.review;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaReviewRepository extends JpaRepository<ReviewEntity, Long> {

    List<ReviewEntity> findByEventId(Long eventId);

    boolean existsByEventId(Long eventId);

    boolean existsByAuthorIdAndEventId(UUID authorId, Long eventId);
}
