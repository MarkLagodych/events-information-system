package cz.vut.iis26.eventsis.persistence.event_registration;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JpaEventRegistrationRepository
        extends JpaRepository<EventRegistrationEntity, Long> {

    List<EventRegistrationEntity> findByUserId(UUID userId);

    List<EventRegistrationEntity> findByEventId(Long eventId);

    long countByEventId(Long eventId);

    boolean existsByUserIdAndEventId(UUID userId, Long eventId);

    List<EventRegistrationEntity> eventId(long eventId);
}
