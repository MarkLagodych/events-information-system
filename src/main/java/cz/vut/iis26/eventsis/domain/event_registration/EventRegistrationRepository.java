package cz.vut.iis26.eventsis.domain.event_registration;

import cz.vut.iis26.eventsis.domain.event_registration.args.CreateEventRegistrationRepositoryArgs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface EventRegistrationRepository {

    CreatedEventRegistrationModel save(
        CreateEventRegistrationRepositoryArgs args);

    Optional<GetEventRegistrationModel> findById(Long id);

    Page<GetEventRegistrationModel> findAll(Pageable pageable);

    Page<GetEventRegistrationModel> findAllByUserId(UUID userId, Pageable pageable);

    Page<GetEventRegistrationModel> findAllByEventId(Long eventId, Pageable pageable);

    Page<PendingPaymentModel> findPendingPayments(
        UUID organizerId, boolean canModerate, Instant now, Pageable pageable
    );

    GetEventRegistrationModel confirmPayment(Long id);

    void deleteById(Long id);

    long countByEventId(Long eventId);

    boolean existsByUserIdAndEventId(UUID userId, Long eventId);
}
