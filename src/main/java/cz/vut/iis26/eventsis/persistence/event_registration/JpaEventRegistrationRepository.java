package cz.vut.iis26.eventsis.persistence.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.PendingPaymentModel;
import org.jspecify.annotations.NullMarked;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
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
    Page<EventRegistrationEntity> findAll(Pageable pageable);

    @Query(value = """
        SELECT new cz.vut.iis26.eventsis.domain.event_registration.PendingPaymentModel(
            r.id, r.userId, u.login, r.eventId, e.title, e.startsAt, f.name, f.price
        )
        FROM EventRegistrationEntity r
        JOIN r.event e
        JOIN r.user u
        JOIN r.eventFee f
        WHERE r.paymentConfirmedAt IS NULL
            AND e.advancePaymentRequired = true
            AND e.startsAt > :now
            AND f.price > 0
            AND (:canModerate = true OR e.organizerId = :organizerId)
        """, countQuery = """
        SELECT COUNT(r)
        FROM EventRegistrationEntity r
        JOIN r.event e
        JOIN r.eventFee f
        WHERE r.paymentConfirmedAt IS NULL
            AND e.advancePaymentRequired = true
            AND e.startsAt > :now
            AND f.price > 0
            AND (:canModerate = true OR e.organizerId = :organizerId)
        """)
    Page<PendingPaymentModel> findPendingPayments(
        @Param("organizerId") UUID organizerId,
        @Param("canModerate") boolean canModerate,
        @Param("now") Instant now,
        Pageable pageable
    );

    long countByEventId(Long eventId);

    boolean existsByUserIdAndEventId(UUID userId, Long eventId);
}
