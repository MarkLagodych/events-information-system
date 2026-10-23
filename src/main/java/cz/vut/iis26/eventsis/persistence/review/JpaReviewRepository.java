package cz.vut.iis26.eventsis.persistence.review;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaReviewRepository extends JpaRepository<ReviewEntity, Long> {
    List<ReviewEntity> findByEventId(Long eventId);
}
