package cz.vut.iis26.eventsis.persistence.event_registration;

import org.jspecify.annotations.NullMarked;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
@NullMarked
public interface JpaEventRegistrationRepository
    extends JpaRepository<EventRegistrationEntity, Long> {

    @EntityGraph(attributePaths = {"event", "event.venue", "user"})
    Page<EventRegistrationEntity> findByUserId(UUID userId, Pageable pageable);

    @EntityGraph(attributePaths = {"event", "event.venue", "user"})
    Page<EventRegistrationEntity> findByEventId(Long eventId, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"event", "event.venue", "user"})
    Optional<EventRegistrationEntity> findById(Long id);

    @Override
    @EntityGraph(attributePaths = {"event", "event.venue", "user"})
    List<EventRegistrationEntity> findAll();

    long countByEventId(Long eventId);

    boolean existsByUserIdAndEventId(UUID userId, Long eventId);
}
