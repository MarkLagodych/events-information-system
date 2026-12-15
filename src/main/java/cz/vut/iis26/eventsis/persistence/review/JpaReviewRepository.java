package cz.vut.iis26.eventsis.persistence.review;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaReviewRepository extends JpaRepository<ReviewEntity, Long> {

    Page<ReviewEntity> findByEventId(Long eventId, Pageable pageable);

    @Query("SELECT AVG(r.rating) FROM ReviewEntity r WHERE r.eventId = :eventId")
    Optional<Double> findAverageRatingByEventId(@Param("eventId") Long eventId);

    boolean existsByEventId(Long eventId);

    boolean existsByAuthorIdAndEventId(UUID authorId, Long eventId);
}
